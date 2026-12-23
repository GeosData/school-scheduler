import importlib

import pytest
from fastapi.testclient import TestClient

import api.main as main
from test_engine import CFG


@pytest.fixture
def client():
    main.solves.clear()
    with TestClient(main.app) as test_client:
        yield test_client


def test_removed_routes_and_health(client):
    assert client.get('/livez').json() == {'status': 'ok'}
    assert client.get('/api/workspace').status_code == 404
    assert client.put('/api/workspace', json={}).status_code == 404
    assert client.get('/api/example').status_code == 404


@pytest.mark.parametrize(('value', 'expected'), [(600, 60), (1, 5), ('abc', 30), (None, 30), ('NaN', 30)])
def test_time_limit(client, monkeypatch, value, expected):
    captured = []
    monkeypatch.setattr(main, 'solve', lambda cfg, time_limit: captured.append(time_limit) or {'status': 'OK'})
    assert client.post('/api/solve', json={**CFG, '_timeLimit': value}).json()['status'] == 'OK'
    assert captured == [expected]


def test_large_body_and_recovery(client, monkeypatch):
    monkeypatch.setattr(main, 'solve', lambda cfg, time_limit: {'status': 'OK'})
    response = client.post('/api/solve', content=b'x' * 1_100_000)
    assert response.status_code == 413
    assert response.json()['message'] == 'La configuración es demasiado grande.'
    assert client.post('/api/solve', json=CFG).json()['status'] == 'OK'


@pytest.mark.parametrize('body', [b'', b'{', b'[]', b'null', b'\xff'])
def test_bad_body_and_recovery(client, monkeypatch, body):
    monkeypatch.setattr(main, 'solve', lambda cfg, time_limit: {'status': 'OK'})
    response = client.post('/api/solve', content=body, headers={'Content-Type': 'application/json'})
    assert response.status_code == 400
    assert response.json()['status'] == 'ERROR'
    assert 'formato' in response.json()['message']
    assert client.post('/api/solve', json=CFG).json()['status'] == 'OK'


def test_solve_failure_and_recovery(client, monkeypatch):
    def fail(cfg, time_limit):
        raise RuntimeError('failure')
    monkeypatch.setattr(main, 'solve', fail)
    response = client.post('/api/solve', json=CFG)
    assert response.status_code == 500
    assert response.json() == {'status': 'ERROR', 'message': 'No se pudo generar el horario. Intenta de nuevo.'}
    monkeypatch.setattr(main, 'solve', lambda cfg, time_limit: {'status': 'OK'})
    assert client.post('/api/solve', json=CFG).json()['status'] == 'OK'


def test_unexpected_config_and_recovery(client, monkeypatch):
    monkeypatch.setattr(main, 'solve', lambda cfg, time_limit: {'status': 'OK'})
    response = client.post('/api/solve', json={'tasks': 'unexpected'})
    assert response.json()['status'] in ('INVALID', 'ERROR')
    assert response.json().get('message')
    assert client.post('/api/solve', json=CFG).json()['status'] == 'OK'


def test_blocked_config_does_not_count(client, monkeypatch):
    monkeypatch.setattr(main, 'solve', lambda cfg, time_limit: {'status': 'OK'})
    groups = ['B-1', 'B-2', 'B-3', 'B-4']
    bad = {**CFG, 'teachers': {**CFG['teachers'], 'Prof-Bloques': {'notAfterPeriod': 4}}, 'groups': CFG['groups'] + groups, 'tasks': CFG['tasks'] + [{'teacher': 'Prof-Bloques', 'subject': 'Matematicas', 'group': g, 'weekly': 5} for g in groups]}
    for _ in range(31):
        response = client.post('/api/solve', json=bad)
        assert response.json()['status'] == 'INVALID'
        assert any('Prof-Bloques' in problem for problem in response.json()['problems'])
    assert client.post('/api/solve', json=CFG).json()['status'] == 'OK'


def test_limit_per_last_forwarded_ip_and_expiry(client, monkeypatch):
    monkeypatch.setattr(main, 'solve', lambda cfg, time_limit: {'status': 'OK'})
    clock = [10000]
    monkeypatch.setattr(main.time, 'monotonic', lambda: clock[0])
    for i in range(30):
        assert client.post('/api/solve', json=CFG, headers={'X-Forwarded-For': f'{i}, 1.2.3.4'}).status_code == 200
    response = client.post('/api/solve', json=CFG, headers={'X-Forwarded-For': 'other, 1.2.3.4'})
    assert response.status_code == 429
    assert response.json()['status'] == 'LIMIT'
    assert 'Intenta de nuevo' in response.json()['message']
    assert client.post('/api/solve', json=CFG, headers={'X-Forwarded-For': '1.2.3.5'}).status_code == 200
    clock[0] += 3600
    assert client.post('/api/solve', json=CFG, headers={'X-Forwarded-For': '1.2.3.4'}).status_code == 200


def test_cors_errors(monkeypatch):
    monkeypatch.setenv('CORS_ORIGINS', 'https://example.com')
    importlib.reload(main)
    try:
        with TestClient(main.app) as client:
            headers = {'Origin': 'https://example.com'}
            response = client.post('/api/solve', content=b'x' * 1_100_000, headers=headers)
            assert response.status_code == 413
            assert response.headers['access-control-allow-origin'] == headers['Origin']
            monkeypatch.setattr(main, 'solve', lambda cfg, time_limit: {'status': 'OK'})
            for _ in range(30):
                client.post('/api/solve', json=CFG, headers=headers)
            response = client.post('/api/solve', json=CFG, headers=headers)
            assert response.status_code == 429
            assert response.headers['access-control-allow-origin'] == headers['Origin']
            main.solves.clear()
            monkeypatch.setattr(main, 'solve', lambda cfg, time_limit: 1 / 0)
            response = client.post('/api/solve', json=CFG, headers=headers)
            assert response.status_code == 500
            assert response.headers['access-control-allow-origin'] == headers['Origin']
    finally:
        monkeypatch.delenv('CORS_ORIGINS')
        importlib.reload(main)

@pytest.mark.parametrize(('field', 'value'), [
    ('periodsPerDay', 10**9), ('periodsPerDay', 'incorrecto'),
    ('days', 'lunes'), ('days', list(range(8))),
    ('tasks', 'incorrecto'), ('tasks', [{'weekly': 10**9}]),
    ('tasks', [{'weekly': -1}]), ('tasks', [{'weekly': 2.5}]), ('tasks', [{'weekly': True}]), ('tasks', [{'weekly': '2'}]), ('tasks', [None]),
    ('teachers', []), ('teachers', {str(i): {} for i in range(1001)}),
    ('groups', {}), ('groups', list(range(501))),
    ('subjects', []), ('subjects', {str(i): {} for i in range(301)}),
])
def test_online_limits_and_recovery(client, monkeypatch, field, value):
    called = []
    monkeypatch.setattr(main, 'solve', lambda cfg, time_limit: called.append(cfg) or {'status': 'OK'})
    response = client.post('/api/solve', json={**CFG, field: value})
    assert response.status_code == 400
    assert response.json() == {'status': 'ERROR', 'message': 'La configuración no es válida o supera los límites de la versión en línea. Revisa los datos o usa el descargable para colegios más grandes.'}
    assert not called
    assert client.post('/api/solve', json=CFG).json()['status'] == 'OK'
    assert len(called) == 1


def test_solve_rejects_config_missing_required_keys(client):
    r = client.post("/api/solve", json={"levels": [], "activeId": 1, "data": {}})
    assert r.status_code == 400
    assert r.json()["status"] == "ERROR"
