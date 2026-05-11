from rest_framework import viewsets, status
from rest_framework.response import Response
from rest_framework.decorators import action
from rest_framework.permissions import IsAuthenticated, AllowAny
from .models import User, Category, Petition, Signature, Question, Notification
from .serializers import (
    UserSerializer, CategorySerializer, PetitionSerializer,
    SignatureSerializer, QuestionSerializer, NotificationSerializer,
)


class UserViewSet(viewsets.ModelViewSet):
    queryset = User.objects.all()
    serializer_class = UserSerializer
    permission_classes = [IsAuthenticated]


class CategoryViewSet(viewsets.ModelViewSet):
    queryset = Category.objects.all().order_by('name')
    serializer_class = CategorySerializer
    permission_classes = [AllowAny]
    pagination_class = None


class PetitionViewSet(viewsets.ModelViewSet):
    queryset = Petition.objects.all().order_by('-created_at')
    serializer_class = PetitionSerializer

    def get_permissions(self):
        if self.action in ['list', 'retrieve', 'trending', 'signataires', 'questions']:
            return [AllowAny()]
        return [IsAuthenticated()]

    def get_queryset(self):
        queryset = Petition.objects.all().order_by('-created_at')
        category = self.request.query_params.get('category')
        search = self.request.query_params.get('search')
        is_global = self.request.query_params.get('is_global')
        author = self.request.query_params.get('author')
        signed_by = self.request.query_params.get('signed_by')

        if category:
            queryset = queryset.filter(category__slug__iexact=category)
        if search:
            queryset = queryset.filter(title__icontains=search) | queryset.filter(description__icontains=search)
        if is_global in ['true', '1', 'True']:
            queryset = queryset.filter(is_global=True)
        if author:
            queryset = queryset.filter(author_id=author)
        if signed_by:
            queryset = queryset.filter(signatures__user_id=signed_by)
            
        return queryset.distinct()

    def perform_create(self, serializer):
        petition = serializer.save(author=self.request.user)
        # Créer une notification pour l'auteur
        Notification.objects.create(
            user=self.request.user,
            type='petition_created',
            title='Pétition publiée !',
            body=f'Votre pétition "{petition.title}" est maintenant en ligne.',
            data={'petitionId': str(petition.id)}
        )

    @action(detail=False, methods=['get'], permission_classes=[AllowAny])
    def trending(self, request):
        # Pour le moment, on affiche toutes les pétitions actives comme étant "en tendance"
        # ou on peut filtrer par nombre de signatures plus tard.
        petitions = self.get_queryset().filter(status='active')
        page = self.paginate_queryset(petitions)
        if page is not None:
            serializer = self.get_serializer(page, many=True)
            return self.get_paginated_response(serializer.data)
        serializer = self.get_serializer(petitions, many=True)
        return Response(serializer.data)

    @action(detail=True, methods=['post', 'delete'])
    def sign(self, request, pk=None):
        petition = self.get_object()
        if request.method == 'POST':
            if petition.signatures.filter(user=request.user).exists():
                return Response({'detail': 'User already signed this petition.'}, status=status.HTTP_400_BAD_REQUEST)
            signature = Signature.objects.create(
                petition=petition,
                user=request.user,
                comment=request.data.get('comment', ''),
                is_anonymous=request.data.get('isAnonymous', False),
            )
            serializer = SignatureSerializer(signature)
            return Response(serializer.data, status=status.HTTP_201_CREATED)

        signature = petition.signatures.filter(user=request.user).first()
        if not signature:
            return Response({'detail': 'Signature not found.'}, status=status.HTTP_404_NOT_FOUND)
        signature.delete()
        return Response(status=status.HTTP_204_NO_CONTENT)

    @action(detail=True, methods=['get'], permission_classes=[AllowAny])
    def signataires(self, request, pk=None):
        petition = self.get_object()
        signatures = petition.signatures.order_by('-signed_at')
        page = self.paginate_queryset(signatures)
        if page is not None:
            serializer = SignatureSerializer(page, many=True)
            return self.get_paginated_response(serializer.data)
        serializer = SignatureSerializer(signatures, many=True)
        return Response(serializer.data)

    @action(detail=True, methods=['get', 'post'])
    def questions(self, request, pk=None):
        petition = self.get_object()
        if request.method == 'POST':
            if not request.user.is_authenticated:
                return Response({'detail': 'Authentication required'}, status=status.HTTP_401_UNAUTHORIZED)
            body = request.data.get('body', '').strip()
            if not body:
                return Response({'detail': 'Question body is required.'}, status=status.HTTP_400_BAD_REQUEST)
            question = Question.objects.create(
                petition=petition,
                author=request.user,
                body=body,
            )
            serializer = QuestionSerializer(question)
            return Response(serializer.data, status=status.HTTP_201_CREATED)

        questions = petition.questions.order_by('-created_at')
        serializer = QuestionSerializer(questions, many=True)
        return Response(serializer.data)


class NotificationViewSet(viewsets.ModelViewSet):
    serializer_class = NotificationSerializer
    permission_classes = [IsAuthenticated]

    def get_queryset(self):
        return Notification.objects.filter(user=self.request.user).order_by('-created_at')

    @action(detail=False, methods=['post'])
    def mark_all_read(self, request):
        notifications = self.get_queryset().filter(is_read=False)
        notifications.update(is_read=True)
        return Response({'detail': 'Notifications marked as read.'})
