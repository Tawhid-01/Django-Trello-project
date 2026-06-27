# list/serializers.py
from rest_framework import serializers
from .models import List

class ListSerializer(serializers.ModelSerializer):
    class Meta:
        model = List
        fields = '__all__'
        # This tells Django not to expect 'board' from the frontend JSON payload
        read_only_fields = ['board']