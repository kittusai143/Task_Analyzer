from datetime import date

def calculate_score(task, all_tasks):
    score = 0
    explanation = []

    # 1. URGENCY
    days_left = (task["due_date"] - date.today()).days
    if days_left < 0:
        urgency = 20
        explanation.append("Past due date")
    else:
        urgency = max(1, 10 - days_left)
        explanation.append(f"Due soon in {days_left} days")

    # 2. IMPORTANCE
    importance = task["importance"] * 1.5
    explanation.append(f"High importance: {task['importance']}")

    # 3. EFFORT (quick wins)
    effort_score = max(1, 10 - task["estimated_hours"])
    explanation.append(f"Low effort: {task['estimated_hours']} hrs")

    # 4. DEPENDENCIES
    dep_count = len(task.get("dependencies", []))
    dep_score = dep_count * 5
    if dep_count > 0:
        explanation.append(f"Blocks {dep_count} tasks")

    score = urgency + importance + effort_score + dep_score

    return score, "; ".join(explanation)
