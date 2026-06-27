from rest_framework.viewsets import ModelViewSet
from rest_framework.generics import ListCreateAPIView
from .serializers import ListSerializer
from rest_framework.exceptions import PermissionDenied
from task.models import Task
from task.serializers import TaskSerializer
from .models import List

# Create your views here.
class ListViewSet(ModelViewSet):
    serializer_class = ListSerializer
    queryset = List.objects.all()

class ListTaskAPIView(ListCreateAPIView):
    serializer_class = ListSerializer
    querysrt = Task.objects.all()

    def get_queryset(self):
        list_id = self.kwargs['list_id']
        task_list = List.objects.filter(id=list_id).first()

        if not list:
           raise PermissionDenied("You do not have permission to own this list")
        return Task.objects.filter(list=task_list)
    
    def perform_create(self, serializer):
        list_id = self.kwargs['list_id']
        task_list = List.objects.filter(id=list_id).first()

        if not list:
           raise PermissionDenied("You do not have permission to own this list")
        serializer.save(list=task_list)