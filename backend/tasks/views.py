from rest_framework.views import APIView
from rest_framework.response import Response
from rest_framework import status
from .serializers import TaskSerializer
from .scoring import calculate_score
from datetime import datetime

class AnalyzeTasks(APIView):
    def post(self, request):
        tasks = request.data

        scored_tasks = []
        for t in tasks:
            try:
                t["due_date"] = datetime.strptime(t["due_date"], "%Y-%m-%d").date()
                score, explanation = calculate_score(t, tasks)
                t["score"] = score
                t["explanation"] = explanation
                scored_tasks.append(t)
            except:
                continue

        scored_tasks.sort(key=lambda x: x["score"], reverse=True)

        return Response(scored_tasks)


class SuggestTasks(APIView):
    def get(self, request):
        tasks = request.query_params.get("tasks")

        if not tasks:
            return Response({"error": "Provide ?tasks=[] JSON"}, status=400)

        import json
        tasks = json.loads(tasks)

        for t in tasks:
            t["due_date"] = datetime.strptime(t["due_date"], "%Y-%m-%d").date()
            t["score"], t["explanation"] = calculate_score(t, tasks)

        tasks.sort(key=lambda x: x["score"], reverse=True)

        return Response(tasks[:3])
