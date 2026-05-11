from rest_framework import serializers
from .models import User, Category, Petition, Signature, Question, Notification


class UserSerializer(serializers.ModelSerializer):
    petitionsCreated = serializers.SerializerMethodField()
    petitionsSigned = serializers.SerializerMethodField()
    createdAt = serializers.DateTimeField(source='date_joined', read_only=True)

    class Meta:
        model = User
        fields = [
            'id', 'username', 'createdAt', 'petitionsCreated', 'petitionsSigned',
        ]

    def get_petitionsCreated(self, obj):
        return obj.petitions_created.count()

    def get_petitionsSigned(self, obj):
        return obj.signatures.count()


class CategorySerializer(serializers.ModelSerializer):
    class Meta:
        model = Category
        fields = ['id', 'name', 'slug', 'icon']


class SignatureSerializer(serializers.ModelSerializer):
    user = serializers.SerializerMethodField()
    petition = serializers.SerializerMethodField()
    signedAt = serializers.DateTimeField(source='signed_at', read_only=True)
    isAnonymous = serializers.BooleanField(source='is_anonymous')

    class Meta:
        model = Signature
        fields = ['id', 'user', 'petition', 'comment', 'isAnonymous', 'signedAt']

    def get_user(self, obj):
        return {
            'id': str(obj.user.id),
            'username': obj.user.username,
        }

    def get_petition(self, obj):
        return str(obj.petition.id)


class QuestionSerializer(serializers.ModelSerializer):
    author = serializers.SerializerMethodField()
    createdAt = serializers.DateTimeField(source='created_at', read_only=True)
    answeredAt = serializers.DateTimeField(source='answered_at', read_only=True)

    class Meta:
        model = Question
        fields = ['id', 'petition', 'author', 'body', 'answer', 'answeredAt', 'createdAt']
        extra_kwargs = {
            'petition': {'read_only': True},
        }

    def get_author(self, obj):
        return {
            'id': str(obj.author.id),
            'username': obj.author.username,
        }


class PetitionSerializer(serializers.ModelSerializer):
    author = UserSerializer(read_only=True)
    category = CategorySerializer(read_only=True)
    categoryId = serializers.PrimaryKeyRelatedField(
        source='category', queryset=Category.objects.all(), write_only=True
    )
    coverImage = serializers.CharField(source='cover_image', allow_blank=True, required=False, allow_null=True)
    signatureCount = serializers.SerializerMethodField()
    signatureGoal = serializers.IntegerField(source='signature_goal', required=False)
    isTrending = serializers.BooleanField(source='is_trending', required=False)
    isGlobal = serializers.BooleanField(source='is_global', required=False)
    createdAt = serializers.DateTimeField(source='created_at', read_only=True)
    updatedAt = serializers.DateTimeField(source='updated_at', read_only=True)
    isSigned = serializers.SerializerMethodField()

    class Meta:
        model = Petition
        fields = [
            'id', 'title', 'description', 'author', 'category', 'categoryId',
            'coverImage', 'signatureCount', 'signatureGoal', 'isTrending',
            'isGlobal', 'location', 'createdAt', 'updatedAt', 'isSigned', 'status',
        ]

    def get_signatureCount(self, obj):
        return obj.signatures.count()

    def get_isSigned(self, obj):
        request = self.context.get('request')
        if not request or request.user.is_anonymous:
            return False
        return obj.signatures.filter(user=request.user).exists()


class NotificationSerializer(serializers.ModelSerializer):
    isRead = serializers.BooleanField(source='is_read')
    createdAt = serializers.DateTimeField(source='created_at', read_only=True)

    class Meta:
        model = Notification
        fields = ['id', 'type', 'title', 'body', 'isRead', 'data', 'createdAt']
