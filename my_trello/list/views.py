from rest_framework.viewsets import ModelViewSet
from rest_framework.exceptions import PermissionDenied
from rest_framework.permissions import IsAuthenticated
from board.models import Board
from .models import List
from .serializers import ListSerializer


class ListViewSet(ModelViewSet):
    serializer_class = ListSerializer
    permission_classes = [IsAuthenticated]

    def get_queryset(self):
        return List.objects.filter(board__owner=self.request.user)

    def perform_create(self, serializer):
        board_id = self.request.data.get('board')
        board = Board.objects.filter(pk=board_id, owner=self.request.user).first()
        if board is None:
            raise PermissionDenied("Board not found or you do not have access to it.")
        serializer.save(board=board)


from rest_framework.generics import ListCreateAPIView
from task.models import Task
from task.serializers import TaskSerializer


class ListTaskAPIView(ListCreateAPIView):
    serializer_class = TaskSerializer
    permission_classes = [IsAuthenticated]

    def get_list(self):
        task_list = List.objects.filter(pk=self.kwargs['list_id'], board__owner=self.request.user).first()
        if task_list is None:
            raise PermissionDenied("List not found or you do not have access to it.")
        return task_list

    def get_queryset(self):
        return Task.objects.filter(list=self.get_list()).order_by('id')

    def perform_create(self, serializer):
        serializer.save(list=self.get_list())
