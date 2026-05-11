import { Colors } from '@/constants/Colors';
import { useAuthContext } from '@/lib/context/AuthContext';
import { petitionService } from '@/lib/services/petitionService';
import { categoryService } from '@/lib/services/categoryService';
import { Category } from '@/types';
import { AlertCircle, CheckCircle, Check } from '@tamagui/lucide-icons';
import { useRouter } from 'expo-router';
import { useEffect, useState } from 'react';
import { SafeAreaView } from 'react-native-safe-area-context';
import {
    Adapt,
    Button,
    Card,
    Input,
    ScrollView,
    Select,
    Sheet,
    Spinner,
    Text,
    TextArea,
    XStack,
    YStack,
} from 'tamagui';

/**
 * Create Petition Screen - Form to create a new petition
 */
export default function CreateScreen() {
  const router = useRouter();
  const { user } = useAuthContext();
  const [title, setTitle] = useState('');
  const [description, setDescription] = useState('');
  const [categories, setCategories] = useState<Category[]>([]);
  const [categoryId, setCategoryId] = useState('');
  const [isGlobal, setIsGlobal] = useState(true);
  const [signatureGoal, setSignatureGoal] = useState('100');
  const [loading, setLoading] = useState(false);
  const [loadingCats, setLoadingCats] = useState(true);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState(false);

  useEffect(() => {
    loadCategories();
  }, []);

  const loadCategories = async () => {
    try {
      setLoadingCats(true);
      const data = await categoryService.list();
      setCategories(data);
      if (data.length > 0) {
        setCategoryId(data[0].id);
      }
    } catch (err) {
      console.error('Error loading categories:', err);
    } finally {
      setLoadingCats(false);
    }
  };

  const handleSubmit = async () => {
    setError('');
    setSuccess(false);

    // Validation
    if (!title.trim()) {
      setError('Le titre est requis');
      return;
    }
    if (!description.trim()) {
      setError('La description est requise');
      return;
    }
    if (!categoryId) {
      setError('Sélectionnez une catégorie');
      return;
    }
    if (!user?.id) {
      setError('Utilisateur non identifié');
      return;
    }

    try {
      setLoading(true);
      const goal = Math.max(10, parseInt(signatureGoal) || 100);

      await petitionService.create({
        title: title.trim(),
        description: description.trim(),
        categoryId,
        authorId: user.id,
        isGlobal,
        signatureGoal: goal,
      });

      setSuccess(true);
      setTitle('');
      setDescription('');
      if (categories.length > 0) setCategoryId(categories[0].id);
      setSignatureGoal('100');

      // Force navigation to home after a short delay
      setTimeout(() => {
        router.push('/(tabs)/');
      }, 1500);
    } catch (err: any) {
      const msg = err.response?.data?.detail || err.message || 'Erreur lors de la création';
      setError(msg);
    } finally {
      setLoading(false);
    }
  };

  if (success) {
    return (
      <SafeAreaView edges={['top']} style={{ flex: 1, backgroundColor: Colors.surface }}>
        <YStack flex={1} justifyContent="center" alignItems="center" padding="$4">
          <CheckCircle size={64} color={Colors.tertiary} marginBottom="$4" />
          <Text fontSize={24} fontWeight="700" color="$onSurface" marginBottom="$2">
            Pétition créée! 🎉
          </Text>
          <Text fontSize={14} color="$onSurfaceVariant" textAlign="center">
            Votre pétition a été publiée avec succès. Redirection...
          </Text>
        </YStack>
      </SafeAreaView>
    );
  }

  return (
    <SafeAreaView edges={['top']} style={{ flex: 1, backgroundColor: Colors.surface }}>
      <ScrollView backgroundColor="$surface" flex={1}>
        <YStack padding="$4" gap="$4">
          {/* Header */}
          <YStack gap="$2" marginBottom="$2">
            <Text fontSize={24} fontWeight="700" color="$onSurface">
              Créer une pétition
            </Text>
            <Text fontSize={14} color="$onSurfaceVariant">
              Partagez votre cause et inspirez le changement
            </Text>
          </YStack>

          {/* Error Message */}
          {error && (
            <Card padding="$3" backgroundColor="rgba(164, 2, 19, 0.1)" borderRadius={8}>
              <XStack gap="$2">
                <AlertCircle size={20} color={Colors.secondary} />
                <Text color={Colors.secondary} fontSize={13} flex={1}>
                  {error}
                </Text>
              </XStack>
            </Card>
          )}

          {/* Form Fields */}
          <YStack gap="$3">
            {/* Title */}
            <YStack gap="$2">
              <Text fontSize={12} fontWeight="600" color="$onSurface">
                Titre *
              </Text>
              <Input
                placeholder="Quel est votre cause?"
                value={title}
                onChangeText={setTitle}
                editable={!loading}
                backgroundColor="$surfaceContainer"
                borderColor="$outline"
                borderWidth={1}
                color="$onSurface"
                placeholderTextColor="$onSurfaceVariant"
                height={44}
                paddingHorizontal="$3"
                borderRadius={8}
                fontSize={14}
              />
            </YStack>

            {/* Description */}
            <YStack gap="$2">
              <Text fontSize={12} fontWeight="600" color="$onSurface">
                Description *
              </Text>
              <TextArea
                placeholder="Décrivez votre pétition en détail..."
                value={description}
                onChangeText={setDescription}
                editable={!loading}
                backgroundColor="$surfaceContainer"
                borderColor="$outline"
                borderWidth={1}
                color="$onSurface"
                placeholderTextColor="$onSurfaceVariant"
                paddingHorizontal="$3"
                paddingVertical="$3"
                borderRadius={8}
                fontSize={14}
                minHeight={120}
              />
            </YStack>

            {/* Category */}
            <YStack gap="$2">
              <Text fontSize={12} fontWeight="600" color="$onSurface">
                Catégorie *
              </Text>
              <Select value={categoryId} onValueChange={setCategoryId} disabled={loading || loadingCats}>
                <Select.Trigger
                  width="100%"
                  height={44}
                  borderRadius={8}
                  borderWidth={1}
                  borderColor="$outline"
                  backgroundColor="$surfaceContainer"
                >
                  <Select.Value color="$onSurface" placeholder="Choisir une catégorie" />
                </Select.Trigger>

                <Adapt when="sm" platform="touch">
                  <Sheet
                    modal
                    dismissOnSnapToBottom
                    animationConfig={{
                      type: 'spring',
                      damping: 20,
                      mass: 1.2,
                      stiffness: 250,
                    }}
                  >
                    <Sheet.Frame backgroundColor="$surfaceContainer">
                      <Sheet.ScrollView>
                        <Adapt.Contents />
                      </Sheet.ScrollView>
                    </Sheet.Frame>
                    <Sheet.Overlay
                      animation="lazy"
                      enterStyle={{ opacity: 0 }}
                      exitStyle={{ opacity: 0 }}
                      backgroundColor="rgba(0,0,0,0.5)"
                    />
                  </Sheet>
                </Adapt>

                <Select.Content zIndex={200000} backgroundColor="$surfaceContainer" borderColor="$outline" borderWidth={1}>
                  <Select.ScrollUpButton />
                  <Select.Viewport minWidth={200}>
                    <Select.Group>
                      {categories.map((cat, index) => (
                        <Select.Item 
                          key={cat.id} 
                          index={index} 
                          value={cat.id} 
                          label={cat.name}
                          backgroundColor="$surfaceContainer"
                          pressStyle={{ backgroundColor: '$surfaceContainerHigh' }}
                        >
                          <Select.ItemText color="$onSurface">{cat.name}</Select.ItemText>
                          <Select.ItemIndicator marginLeft="auto">
                            <Check size={16} color="$primary" />
                          </Select.ItemIndicator>
                        </Select.Item>
                      ))}
                    </Select.Group>
                  </Select.Viewport>
                  <Select.ScrollDownButton />
                </Select.Content>
              </Select>
            </YStack>

            {/* Signature Goal */}
            <YStack gap="$2">
              <Text fontSize={12} fontWeight="600" color="$onSurface">
                Objectif de signatures
              </Text>
              <Input
                placeholder="100"
                value={signatureGoal}
                onChangeText={setSignatureGoal}
                editable={!loading}
                backgroundColor="$surfaceContainer"
                borderColor="$outline"
                borderWidth={1}
                color="$onSurface"
                placeholderTextColor="$onSurfaceVariant"
                height={44}
                paddingHorizontal="$3"
                borderRadius={8}
                fontSize={14}
                keyboardType="number-pad"
              />
            </YStack>

            {/* Scope */}
            <YStack gap="$2">
              <Text fontSize={12} fontWeight="600" color="$onSurface">
                Portée
              </Text>
              <XStack gap="$3">
                <Button
                  flex={1}
                  height={44}
                  borderRadius={8}
                  borderWidth={2}
                  borderColor={isGlobal ? '$primary' : '$outline'}
                  backgroundColor={isGlobal ? 'rgba(68, 216, 241, 0.1)' : '$surfaceContainer'}
                  onPress={() => setIsGlobal(true)}
                  disabled={loading}
                >
                  <Text color={isGlobal ? '$primary' : '$onSurface'} fontWeight="600">
                    Global
                  </Text>
                </Button>
                <Button
                  flex={1}
                  height={44}
                  borderRadius={8}
                  borderWidth={2}
                  borderColor={!isGlobal ? '$primary' : '$outline'}
                  backgroundColor={!isGlobal ? 'rgba(68, 216, 241, 0.1)' : '$surfaceContainer'}
                  onPress={() => setIsGlobal(false)}
                  disabled={loading}
                >
                  <Text color={!isGlobal ? '$primary' : '$onSurface'} fontWeight="600">
                    Local
                  </Text>
                </Button>
              </XStack>
            </YStack>
          </YStack>

          {/* Submit Button */}
          <Button
            onPress={handleSubmit}
            disabled={loading || loadingCats}
            height={48}
            borderRadius={8}
            backgroundColor="$primary"
            pressStyle={{ opacity: 0.8 }}
            marginTop="$4"
          >
            {loading ? (
              <XStack gap="$2" alignItems="center">
                <Spinner size="small" color="$onPrimary" />
                <Text color="$onPrimary" fontWeight="600">
                  Création...
                </Text>
              </XStack>
            ) : (
              <Text color="$onPrimary" fontWeight="700" fontSize={16}>
                Publier la pétition
              </Text>
            )}
          </Button>
        </YStack>
      </ScrollView>
    </SafeAreaView>
  );
}
