from ortools.sat.python import cp_model


def validate(cfg):
    problems, seen = [], set()

    def add(msg):
        if msg not in seen:
            seen.add(msg)
            problems.append(msg)

    subjects = cfg.get("subjects", {})
    teachers = cfg.get("teachers", {})
    groups = set(cfg.get("groups", []))
    room_types = cfg.get("roomTypes", {})
    days = cfg.get("days", [])
    P = int(cfg.get("periodsPerDay", 0) or 0)
    slots = len(days) * P

    for t in cfg.get("tasks", []):
        if t.get("subject") not in subjects:
            add(f"Una carga usa la materia «{t.get('subject')}» que no está en Materias.")
        if t.get("teacher") not in teachers:
            add(f"Una carga usa el docente «{t.get('teacher')}» que no está en Docentes.")
        if t.get("group") not in groups:
            add(f"Una carga usa el grupo «{t.get('group')}» que no está en Grupos.")

    for name, s in subjects.items():
        allowed = [rt for rt in s.get("allowedRoomTypes", []) if room_types.get(rt, 0) > 0]
        if not allowed:
            add(f"La materia «{name}» no tiene ningún tipo de salón disponible (revisa Salones y los tipos permitidos).")

    load = {}
    for t in cfg.get("tasks", []):
        load[t.get("group")] = load.get(t.get("group"), 0) + int(t.get("weekly", 0) or 0)
    for g, h in load.items():
        if g in groups and slots and h > slots:
            add(f"El grupo «{g}» tiene {h} horas semanales, pero la jornada solo alcanza {slots} horas de clase ({len(days)} días × {P} horas). Sube las horas por día o baja la carga.")

    tload = {}
    for t in cfg.get("tasks", []):
        tload[t.get("teacher")] = tload.get(t.get("teacher"), 0) + int(t.get("weekly", 0) or 0)
    for tname, te in teachers.items():
        limit = te.get("notAfterPeriod")
        avail = (limit if limit is not None else P) * len(days)
        if avail and tload.get(tname, 0) > avail:
            add(f"El docente «{tname}» tiene {tload.get(tname)} horas asignadas pero solo {avail} disponibles (por su tope de horario). Baja su carga o sube su tope.")

    segments = build_segments(P, set(cfg.get("breakAfterPeriods", [])))
    for tname, te in teachers.items():
        lengths = []
        for t in cfg.get("tasks", []):
            if t.get("teacher") == tname and t.get("subject") in subjects:
                lengths += sessions_of(int(t.get("weekly", 0) or 0), subjects[t["subject"]].get("block", 0))
        for L in sorted({n for n in lengths if n > 1}):
            needed = sum(1 for n in lengths if n >= L)
            usable = [sum(1 for p in seg if teacher_available(te, p)) for seg in segments]
            fit = len(days) * sum(u // L for u in usable)
            if needed > fit:
                add(f"El docente «{tname}» necesita {needed} bloques de {L} horas seguidas o más, pero entre los descansos y su tope de horario solo caben {fit} por semana. Mueve un descanso, sube su tope o reparte su carga.")

    return problems


def build_segments(periods, break_after):
    segments, cur = [], []
    for p in range(periods):
        cur.append(p)
        if p in break_after:
            segments.append(cur)
            cur = []
    if cur:
        segments.append(cur)
    return segments


def sessions_of(weekly, block):
    if block and block > 1:
        s = [block] * (weekly // block)
        if weekly % block:
            s.append(weekly % block)
        return s
    return [1] * weekly


def teacher_available(teacher, period):
    limit = teacher.get("notAfterPeriod")
    return limit is None or period < limit


def solve(cfg, time_limit=30.0):
    days = cfg["days"]
    D, P = len(days), cfg["periodsPerDay"]
    breaks = set(cfg["breakAfterPeriods"])
    segments = build_segments(P, breaks)
    subjects, room_cap, teachers = cfg["subjects"], cfg["roomTypes"], cfg["teachers"]
    groups = cfg["groups"]

    sessions = []
    for task in cfg["tasks"]:
        subj = subjects[task["subject"]]
        for length in sessions_of(task["weekly"], subj.get("block", 0)):
            sessions.append({
                "teacher": task["teacher"], "subject": task["subject"], "group": task["group"],
                "len": length, "types": subj["allowedRoomTypes"], "cand": [],
            })

    model = cp_model.CpModel()
    place = {}
    for si, s in enumerate(sessions):
        te = teachers[s["teacher"]]
        for d in range(D):
            for seg in segments:
                for i in range(len(seg) - s["len"] + 1):
                    ps = tuple(seg[i:i + s["len"]])
                    if all(teacher_available(te, p) for p in ps):
                        s["cand"].append((d, ps))
        if not s["cand"]:
            return {"status": "INFEASIBLE",
                    "message": f"La clase {s['subject']} de {s['group']} (bloque {s['len']}) no cabe en ningun segmento con la disponibilidad del docente {s['teacher']}."}
        pv = []
        for (d, ps) in s["cand"]:
            v = model.NewBoolVar(f"pl_{si}_{d}_{ps[0]}")
            place[(si, d, ps[0])] = v
            pv.append(v)
        model.AddExactlyOne(pv)

    def occ(si, d, p):
        return [place[(si, dd, ps[0])] for (dd, ps) in sessions[si]["cand"] if dd == d and p in ps]

    allow_free = cfg.get("allowFreePeriods", True)
    for g in groups:
        gs = [si for si, s in enumerate(sessions) if s["group"] == g]
        for d in range(D):
            for p in range(P):
                terms = [t for si in gs for t in occ(si, d, p)]
                if allow_free:
                    if terms:
                        model.Add(sum(terms) <= 1)
                else:
                    model.Add(sum(terms) == 1)

    for tname in teachers:
        ts = [si for si, s in enumerate(sessions) if s["teacher"] == tname]
        for d in range(D):
            for p in range(P):
                terms = [t for si in ts for t in occ(si, d, p)]
                if terms:
                    model.Add(sum(terms) <= 1)

    uses_type = {}
    for si, s in enumerate(sessions):
        tv = []
        for ty in s["types"]:
            v = model.NewBoolVar(f"ut_{si}_{ty}")
            uses_type[(si, ty)] = v
            tv.append(v)
        model.AddExactlyOne(tv)

    n_groups = len(groups)
    for d in range(D):
        for p in range(P):
            for ty, cap in room_cap.items():
                if cap >= n_groups:
                    continue
                terms = []
                for si, s in enumerate(sessions):
                    if ty not in s["types"]:
                        continue
                    ot = occ(si, d, p)
                    if not ot:
                        continue
                    e = sum(ot)
                    if len(s["types"]) == 1:
                        terms.append(e)
                        continue
                    z = model.NewBoolVar(f"z_{si}_{d}_{p}_{ty}")
                    model.Add(z <= e)
                    model.Add(z <= uses_type[(si, ty)])
                    model.Add(z >= e + uses_type[(si, ty)] - 1)
                    terms.append(z)
                if terms:
                    model.Add(sum(terms) <= cap)

    for tname, te in teachers.items():
        mx = te.get("maxHoursPerDay")
        if not mx:
            continue
        ts = [si for si, s in enumerate(sessions) if s["teacher"] == tname]
        for d in range(D):
            terms = [len(ps) * place[(si, dd, ps[0])]
                     for si in ts for (dd, ps) in sessions[si]["cand"] if dd == d]
            if terms:
                model.Add(sum(terms) <= mx)

    rules = cfg.get("rules") or {}

    def rule(name, default_on, default_weight):
        r = rules.get(name) or {}
        return bool(r.get("on", default_on)), int(r.get("weight", default_weight))

    def gap_bools(owners, tag):
        out = []
        for oi, sidxs in enumerate(owners):
            for d in range(D):
                busy = []
                for p in range(P):
                    terms = [t for si in sidxs for t in occ(si, d, p)]
                    bv = model.NewBoolVar(f"b_{tag}_{oi}_{d}_{p}")
                    model.Add(bv == sum(terms)) if terms else model.Add(bv == 0)
                    busy.append(bv)
                before = [None] * P
                for p in range(1, P):
                    bf = model.NewBoolVar(f"bf_{tag}_{oi}_{d}_{p}")
                    model.AddMaxEquality(bf, [before[p - 1], busy[p - 1]] if before[p - 1] is not None else [busy[p - 1]])
                    before[p] = bf
                after = [None] * P
                for p in range(P - 2, -1, -1):
                    af = model.NewBoolVar(f"af_{tag}_{oi}_{d}_{p}")
                    model.AddMaxEquality(af, [after[p + 1], busy[p + 1]] if after[p + 1] is not None else [busy[p + 1]])
                    after[p] = af
                for p in range(P):
                    if before[p] is None or after[p] is None:
                        continue
                    hole = model.NewBoolVar(f"h_{tag}_{oi}_{d}_{p}")
                    model.Add(hole <= 1 - busy[p])
                    model.Add(hole <= before[p])
                    model.Add(hole <= after[p])
                    model.Add(hole >= before[p] + after[p] - busy[p] - 1)
                    out.append(hole)
        return out

    obj = []
    repeats_vars = []

    on, w = rule("noRepeatSameDay", True, 100)
    if on and w:
        for g in groups:
            for subjname in subjects:
                ss = [si for si, s in enumerate(sessions) if s["group"] == g and s["subject"] == subjname]
                if len(ss) < 2:
                    continue
                for d in range(D):
                    dayterms = [place[(si, dd, ps[0])] for si in ss for (dd, ps) in sessions[si]["cand"] if dd == d]
                    if not dayterms:
                        continue
                    ex = model.NewIntVar(0, len(ss), f"ex_{g}_{subjname}_{d}")
                    model.Add(ex >= sum(dayterms) - 1)
                    repeats_vars.append(ex)
        obj.append(w * sum(repeats_vars))

    on, w = rule("groupGaps", True, 3)
    if on and w:
        owners = [[si for si, s in enumerate(sessions) if s["group"] == g] for g in groups]
        obj.append(w * sum(gap_bools(owners, "g")))

    on, w = rule("teacherGaps", True, 1)
    if on and w:
        owners = [[si for si, s in enumerate(sessions) if s["teacher"] == t] for t in teachers]
        obj.append(w * sum(gap_bools(owners, "t")))

    on, w = rule("heavyEarly", False, 2)
    if on and w:
        heavy = []
        for si, s in enumerate(sessions):
            if subjects[s["subject"]].get("heavy"):
                for (d, ps) in s["cand"]:
                    heavy.append(ps[0] * place[(si, d, ps[0])])
        if heavy:
            obj.append(w * sum(heavy))

    if obj:
        model.Minimize(sum(obj))

    solver = cp_model.CpSolver()
    solver.parameters.max_time_in_seconds = time_limit
    solver.parameters.num_search_workers = 8
    solver.parameters.random_seed = 1
    status = solver.Solve(model)

    if status == cp_model.INFEASIBLE:
        return {"status": "INFEASIBLE",
                "message": "No existe un horario posible con estos datos. Revisa la carga contra las franjas disponibles, los topes de docente o los salones (por ejemplo, un grupo con mas horas que franjas, o un docente con demasiadas horas dentro de su tope)."}
    if status not in (cp_model.OPTIMAL, cp_model.FEASIBLE):
        return {"status": "TIMEOUT",
                "message": "El horario es muy ajustado y no se alcanzo a encontrar una solucion en el tiempo dado. Vuelve a generar (a veces la encuentra al segundo intento), o dale mas tiempo aflojando alguna restriccion (mas franjas, menos horas por bloque o menos topes de docente)."}

    def empty_grid():
        return [[None for _ in range(P)] for _ in range(D)]

    by_group = {g: empty_grid() for g in groups}
    by_teacher = {t: empty_grid() for t in teachers}
    for si, s in enumerate(sessions):
        for (d, ps) in s["cand"]:
            if solver.Value(place[(si, d, ps[0])]):
                ty = next(t for t in s["types"] if solver.Value(uses_type[(si, t)]))
                for p in ps:
                    by_group[s["group"]][d][p] = {"subject": s["subject"], "roomType": ty, "teacher": s["teacher"]}
                    by_teacher[s["teacher"]][d][p] = {"subject": s["subject"], "roomType": ty, "group": s["group"]}

    def count_holes(grid):
        h = 0
        for d in range(D):
            col = [1 if grid[d][p] else 0 for p in range(P)]
            if 1 in col:
                a, b = col.index(1), len(col) - 1 - col[::-1].index(1)
                h += (b - a + 1) - sum(col[a:b + 1])
        return h

    return {
        "status": "OPTIMAL" if status == cp_model.OPTIMAL else "FEASIBLE",
        "seconds": round(solver.WallTime(), 1),
        "objective": int(solver.ObjectiveValue()),
        "repeats": sum(solver.Value(ex) for ex in repeats_vars),
        "days": days,
        "periodsPerDay": P,
        "periodMinutes": cfg.get("periodMinutes"),
        "startTime": cfg.get("startTime", "06:30"),
        "breakMinutes": cfg.get("breakMinutes", 0),
        "breakAfterPeriods": sorted(breaks),
        "byGroup": {g: {"grid": by_group[g], "holes": count_holes(by_group[g])} for g in groups},
        "byTeacher": {t: {"grid": by_teacher[t]} for t in teachers},
    }
