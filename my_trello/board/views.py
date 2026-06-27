from django.shortcuts import render
from rest_framework.viewsets import ModelViewSet
from rest_framework.generics import ListCreateAPIView
from .serializers import *
from list.serializers import ListSerializer
from .models import Board
from list.models import List
from rest_framework.exceptions import PermissionDenied
from rest_framework.response import Response
from rest_framework import status
from rest_framework.permissions import AllowAny
from rest_framework.views import APIView
from rest_framework.permissions import IsAuthenticated
# Create your views here.

class RegisterView(APIView):
    permission_classes = [AllowAny] # Anyone can reach this page to register

    def post(self, request):
        serializer = RegisterSerializer(data=request.data)
        if serializer.is_valid():
            serializer.save()
            return Response({"message": "User registered successfully"}, status=status.HTTP_201_CREATED)
        
        # Format errors cleanly to match frontend data expectations
        first_error_key = next(iter(serializer.errors))
        error_msg = f"{first_error_key.capitalize()}: {serializer.errors[first_error_key][0]}"
        return Response({"error": error_msg}, status=status.HTTP_400_BAD_REQUEST)




class BoardViewSet(ModelViewSet):
    serializer_class = BoardSerializer
    queryset = Board.objects.all()
    permission_classes = [IsAuthenticated] # Ensures self.request.user exists

    def get_queryset(self):
        return self.queryset.filter(owner=self.request.user)

    def perform_create(self, serializer):
        serializer.save(owner=self.request.user)

#new api view get lists for a board

class BoardListAPIView(ListCreateAPIView):
    serializer_class = ListSerializer

    def get_queryset(self):
        board_id = self.kwargs['board_id']
        board = Board.objects.filter(id=board_id,owner=self.request.user).first()

        if not board:
           raise PermissionDenied("You do not have permission to own this board")
        return List.objects.filter(board=board)
    
    def perform_create(self, serializer):
        board_id = self.kwargs['board_id']
        board = Board.objects.filter(id=board_id,owner=self.request.user).first()

        if not board:
           raise PermissionDenied("You do not have permission to own this board")
        serializer.save(board=board)
        
    