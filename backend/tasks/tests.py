from django.test import TestCase
from .scoring import calculate_score
from datetime import date, timedelta

class ScoringTests(TestCase):

    def test_high_importance_scores_higher(self):
        task1 = {
            "title": "A",
            "due_date": date.today(),
            "importance": 10,
            "estimated_hours": 5,
            "dependencies": []
        }
        task2 = {
            "title": "B",
            "due_date": date.today(),
            "importance": 1,
            "estimated_hours": 5,
            "dependencies": []
        }
        score1, _ = calculate_score(task1, [])
        score2, _ = calculate_score(task2, [])
        self.assertTrue(score1 > score2)

    def test_past_due_tasks_get_bonus(self):
        task = {
            "title": "Late",
            "due_date": date.today() - timedelta(days=2),
            "importance": 5,
            "estimated_hours": 3,
            "dependencies": []
        }
        score, _ = calculate_score(task, [])
        self.assertTrue(score > 20)

    def test_dependency_weighting(self):
        task = {
            "title": "Dep",
            "due_date": date.today(),
            "importance": 5,
            "estimated_hours": 3,
            "dependencies": [1, 2]
        }
        score, _ = calculate_score(task, [])
        self.assertTrue(score > 10)
