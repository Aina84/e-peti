import { Colors } from '@/constants/Colors';
import { useAuthContext } from '@/lib/context/AuthContext';
import { petitionService } from '@/lib/services/petitionService';
import { questionService } from '@/lib/services/questionService';
import { signatureService } from '@/lib/services/signatureService';
import { Petition, Question, Signature } from '@/types';
import { ChevronLeft, MessageSquare, Share2 } from '@tamagui/lucide-icons';
import { useLocalSearchParams, useRouter } from 'expo-router';
import { useEffect, useState } from 'react';
import { SafeAreaView } from 'react-native-safe-area-context';
import {
  Avatar,
  Button,
  Card,
  Image,
  Input,
  ScrollView,
  Spinner,
  Tabs,
  Text,
  XStack,
  YStack,
} from 'tamagui';

/**
 * Petition Detail Screen
 */
export default function PetitionDetailScreen() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const router = useRouter();
  const { user, refreshUser } = useAuthContext();
  const [petition, setPetition] = useState<Petition | null>(null);
  const [questions, setQuestions] = useState<Question[]>([]);
  const [signatories, setSignatories] = useState<Signature[]>([]);
  const [loading, setLoading] = useState(true);
  const [signing, setSigning] = useState(false);
  const [error, setError] = useState('');
  const [newQuestion, setNewQuestion] = useState('');
  const [submittingQuestion, setSubmittingQuestion] = useState(false);
  const [activeTab, setActiveTab] = useState('details');

  useEffect(() => {
    if (id) loadPetitionDetail();
  }, [id]);

  const loadPetitionDetail = async () => {
    if (!id) return;
    try {
      setLoading(true);
      setError('');
      const petitionData = await petitionService.detail(Array.isArray(id) ? id[0] : id);
      setPetition(petitionData);

      const questionsData = await questionService.list(Array.isArray(id) ? id[0] : id);
      setQuestions(questionsData);

      const signatoriesData = await signatureService.getRecentSignatories(Array.isArray(id) ? id[0] : id, 3);
      setSignatories(signatoriesData);
    } catch (err) {
      const msg = err instanceof Error ? err.message : 'Erreur lors du chargement';
      setError(msg);
    } finally {
      setLoading(false);
    }
  };

  const handleSignPetition = async () => {
    if (!id || !user?.id) return;
    const petitionId = Array.isArray(id) ? id[0] : id;

    try {
      setSigning(true);
      setError('');
      await signatureService.sign(petitionId);
      await petitionService.markAsSigned(petitionId);
      await refreshUser();
      loadPetitionDetail();
    } catch (err) {
      const msg = err instanceof Error ? err.message : 'Erreur lors de la signature';
      setError(msg);
    } finally {
      setSigning(false);
    }
  };

  const handleUnsignPetition = async () => {
    if (!id || !user?.id) return;
    const petitionId = Array.isArray(id) ? id[0] : id;

    try {
      setSigning(true);
      setError('');
      await signatureService.unsign(petitionId);
      await petitionService.markAsUnsigned(petitionId);
      await refreshUser();
      loadPetitionDetail();
    } catch (err) {
      const msg = err instanceof Error ? err.message : 'Erreur lors du désistement';
      setError(msg);
    } finally {
      setSigning(false);
    }
  };

  const handleAskQuestion = async () => {
    if (!id || !user?.id || !newQuestion.trim()) return;
    const petitionId = Array.isArray(id) ? id[0] : id;

    try {
      setSubmittingQuestion(true);
      await questionService.create(petitionId, user.id, newQuestion);
      setNewQuestion('');
      loadPetitionDetail();
    } catch (err) {
      console.error('Error submitting question:', err);
    } finally {
      setSubmittingQuestion(false);
    }
  };

  if (loading) {
    return (
      <SafeAreaView edges={['top']} style={{ flex: 1, backgroundColor: Colors.surface }}>
        <YStack flex={1} justifyContent="center" alignItems="center">
          <Spinner />
        </YStack>
      </SafeAreaView>
    );
  }

  if (!petition) {
    return (
      <SafeAreaView edges={['top']} style={{ flex: 1, backgroundColor: Colors.surface }}>
        <YStack flex={1} padding="$4" justifyContent="center" alignItems="center">
          <Text color="$onSurfaceVariant">Pétition non trouvée</Text>
        </YStack>
      </SafeAreaView>
    );
  }

  const progressPercent = Math.min(
    100,
    (petition.signatureCount / petition.signatureGoal) * 100
  );

  return (
    <SafeAreaView edges={['top']} style={{ flex: 1, backgroundColor: Colors.surface }}>
      <YStack flex={1}>
        {/* Header */}
        <XStack
          justifyContent="space-between"
          alignItems="center"
          paddingHorizontal="$4"
          paddingVertical="$3"
          borderBottomWidth={1}
          borderBottomColor="$outline"
        >
          <Button
            size="$3"
            circular
            icon={<ChevronLeft size={20} />}
            backgroundColor="transparent"
            onPress={() => router.back()}
          />
          <Text fontSize={16} fontWeight="700" color="$onSurface">
            Détails
          </Text>
          <Button
            size="$3"
            circular
            icon={<Share2 size={20} />}
            backgroundColor="transparent"
          />
        </XStack>

        <ScrollView backgroundColor="$surface" flex={1}>
          <YStack gap="$4">
            {/* Cover Image */}
            {petition.coverImage && (
              <Image
                source={{ uri: petition.coverImage }}
                width="100%"
                height={220}
              />
            )}

            <YStack paddingHorizontal="$4" gap="$4">
              {/* Error */}
              {error && (
                <Card padding="$3" backgroundColor="rgba(164, 2, 19, 0.1)">
                  <Text color={Colors.secondary} fontSize={12}>
                    {error}
                  </Text>
                </Card>
              )}

              {/* Category & Status */}
              <XStack gap="$2" alignItems="center">
                <Text
                  fontSize={11}
                  fontWeight="700"
                  color="$primary"
                  backgroundColor="rgba(68, 216, 241, 0.1)"
                  paddingHorizontal="$2"
                  paddingVertical="$1"
                  borderRadius={4}
                >
                  {petition.category.name}
                </Text>
                {petition.isTrending && (
                  <Text
                    fontSize={11}
                    fontWeight="700"
                    color={Colors.tertiary}
                    backgroundColor="rgba(42, 229, 0, 0.1)"
                    paddingHorizontal="$2"
                    paddingVertical="$1"
                    borderRadius={4}
                  >
                    🔥 TENDANCE
                  </Text>
                )}
              </XStack>

              {/* Title */}
              <Text fontSize={22} fontWeight="700" color="$onSurface" lineHeight="$1">
                {petition.title}
              </Text>

              {/* Author */}
              <XStack gap="$2" alignItems="center">
                <Avatar circular size="$4">
                  <Avatar.Fallback backgroundColor="$primary" />
                </Avatar>
                <YStack flex={1}>
                  <Text fontSize={12} fontWeight="700" color="$onSurface">
                    {petition.author.username}
                  </Text>
                  <Text fontSize={10} color="$onSurfaceVariant">
                    Auteur de la pétition
                  </Text>
                </YStack>
              </XStack>

              {/* Progress */}
              <YStack gap="$2">
                <XStack justifyContent="space-between">
                  <Text fontSize={12} fontWeight="600" color="$onSurface">
                    Signatures: {petition.signatureCount.toLocaleString()} /{' '}
                    {petition.signatureGoal.toLocaleString()}
                  </Text>
                  <Text fontSize={12} fontWeight="700" color="$primary">
                    {Math.round(progressPercent)}%
                  </Text>
                </XStack>
                <YStack
                  height={8}
                  backgroundColor="$surfaceContainerLow"
                  borderRadius={4}
                  overflow="hidden"
                >
                  <YStack
                    height="100%"
                    width={`${progressPercent}%`}
                    backgroundColor="$primary"
                  />
                </YStack>
              </YStack>

              {/* Tabs */}
              <Tabs 
                defaultValue="details" 
                orientation="horizontal" 
                flexDirection="column"
                value={activeTab}
                onValueChange={setActiveTab}
              >
                <Tabs.List gap="$2" borderBottomWidth={1} borderBottomColor="$outline">
                  <Tabs.Tab
                    value="details"
                    flex={1}
                    paddingBottom="$3"
                    borderBottomWidth={activeTab === 'details' ? 2 : 0}
                    borderBottomColor="$primary"
                    backgroundColor="transparent"
                  >
                    <Text fontWeight="600" fontSize={12} color={activeTab === 'details' ? '$primary' : '$onSurfaceVariant'}>
                      Détails
                    </Text>
                  </Tabs.Tab>
                  <Tabs.Tab
                    value="signatories"
                    flex={1}
                    paddingBottom="$3"
                    borderBottomWidth={activeTab === 'signatories' ? 2 : 0}
                    borderBottomColor="$primary"
                    backgroundColor="transparent"
                  >
                    <Text fontWeight="600" fontSize={12} color={activeTab === 'signatories' ? '$primary' : '$onSurfaceVariant'}>
                      Signataires ({petition.signatureCount})
                    </Text>
                  </Tabs.Tab>
                  <Tabs.Tab
                    value="questions"
                    flex={1}
                    paddingBottom="$3"
                    borderBottomWidth={activeTab === 'questions' ? 2 : 0}
                    borderBottomColor="$primary"
                    backgroundColor="transparent"
                  >
                    <Text fontWeight="600" fontSize={12} color={activeTab === 'questions' ? '$primary' : '$onSurfaceVariant'}>
                      Questions ({questions.length})
                    </Text>
                  </Tabs.Tab>
                </Tabs.List>

                {/* Details Tab */}
                <Tabs.Content value="details" gap="$3" marginTop="$4">
                  <YStack gap="$3">
                    <Text fontSize={14} color="$onSurface" lineHeight="$1">
                      {petition.description}
                    </Text>
                    <Card padding="$3" backgroundColor="$surfaceContainer" borderRadius={8}>
                      <YStack gap="$2">
                        <Text fontSize={11} color="$onSurfaceVariant" fontWeight="600">
                          INFORMATIONS
                        </Text>
                        <XStack justifyContent="space-between">
                          <Text fontSize={11} color="$onSurfaceVariant">
                            Créée le
                          </Text>
                          <Text fontSize={11} fontWeight="600" color="$onSurface">
                            {new Date(petition.createdAt).toLocaleDateString('fr-FR')}
                          </Text>
                        </XStack>
                        <XStack justifyContent="space-between">
                          <Text fontSize={11} color="$onSurfaceVariant">
                            Statut
                          </Text>
                          <Text fontSize={11} fontWeight="600" color="$primary">
                            {petition.status.toUpperCase()}
                          </Text>
                        </XStack>
                      </YStack>
                    </Card>
                  </YStack>
                </Tabs.Content>

                {/* Signatories Tab */}
                <Tabs.Content value="signatories" gap="$3" marginTop="$4">
                  <YStack gap="$2">
                    {signatories.map((sig) => (
                      <Card
                        key={sig.id}
                        padding="$3"
                        backgroundColor="$surfaceContainer"
                        borderRadius={8}
                      >
                        <XStack gap="$2" alignItems="center">
                          <Avatar
                            circular
                            size="$3"
                          >
                            <Avatar.Fallback backgroundColor="$secondary" />
                          </Avatar>
                          <YStack flex={1}>
                            <Text fontSize={12} fontWeight="700" color="$onSurface">
                              {sig.isAnonymous ? 'Anonyme' : sig.user.username}
                            </Text>
                            <Text fontSize={10} color="$onSurfaceVariant">
                              {new Date(sig.signedAt).toLocaleDateString('fr-FR')}
                            </Text>
                          </YStack>
                        </XStack>
                      </Card>
                    ))}
                  </YStack>
                </Tabs.Content>

                {/* Questions Tab */}
                <Tabs.Content value="questions" gap="$3" marginTop="$4">
                  <YStack gap="$3">
                    {/* Ask Question Form */}
                    <Card padding="$3" backgroundColor="$surfaceContainer">
                      <YStack gap="$2">
                        <Input
                          placeholder="Poser une question..."
                          value={newQuestion}
                          onChangeText={setNewQuestion}
                          backgroundColor="$surface"
                          borderColor="$outline"
                          borderWidth={1}
                          color="$onSurface"
                          placeholderTextColor="$onSurfaceVariant"
                          height={36}
                          paddingHorizontal="$2"
                          borderRadius={6}
                          fontSize={12}
                        />
                        <Button
                          onPress={handleAskQuestion}
                          disabled={submittingQuestion || !newQuestion.trim()}
                          height={36}
                          backgroundColor="$primary"
                          borderRadius={6}
                        >
                          <Text
                            color="$onPrimary"
                            fontWeight="600"
                            fontSize={12}
                          >
                            {submittingQuestion ? 'Envoi...' : 'Envoyer'}
                          </Text>
                        </Button>
                      </YStack>
                    </Card>

                    {/* Questions List */}
                    {questions.length === 0 ? (
                      <Card padding="$4" backgroundColor="$surfaceContainer">
                        <YStack alignItems="center">
                          <Text color="$onSurfaceVariant" textAlign="center" fontSize={12}>
                            Pas de questions pour le moment
                          </Text>
                        </YStack>
                      </Card>
                    ) : (
                      questions.map((q) => (
                        <Card
                          key={q.id}
                          padding="$3"
                          backgroundColor="$surfaceContainer"
                          borderRadius={8}
                          gap="$2"
                        >
                          <XStack gap="$2" alignItems="center">
                            <Avatar
                              circular
                              size="$3"
                            >
                              <Avatar.Fallback backgroundColor="$primary" />
                            </Avatar>
                            <YStack flex={1}>
                              <Text fontSize={11} fontWeight="700" color="$onSurface">
                                {q.author.username}
                              </Text>
                              <Text fontSize={10} color="$onSurfaceVariant">
                                {new Date(q.createdAt).toLocaleDateString('fr-FR')}
                              </Text>
                            </YStack>
                          </XStack>
                          <Text fontSize={12} color="$onSurface">
                            {q.body}
                          </Text>
                          {q.answer && (
                            <Card padding="$2" backgroundColor="$surfaceContainerLow" borderRadius={6}>
                              <Text fontSize={11} color="$onSurfaceVariant" fontWeight="600">
                                Réponse de l'auteur:
                              </Text>
                              <Text fontSize={11} color="$onSurface" marginTop="$1">
                                {q.answer}
                              </Text>
                            </Card>
                          )}
                        </Card>
                      ))
                    )}
                  </YStack>
                </Tabs.Content>
              </Tabs>

              <YStack height={80} />
            </YStack>
          </YStack>
        </ScrollView>

        {/* Footer Actions */}
        <YStack
          paddingHorizontal="$4"
          paddingVertical="$3"
          gap="$2"
          borderTopWidth={1}
          borderTopColor="$outline"
          backgroundColor="$surfaceContainer"
        >
          <Button
            onPress={petition.isSigned ? handleUnsignPetition : handleSignPetition}
            disabled={signing}
            height={48}
            borderRadius={8}
            backgroundColor={petition.isSigned ? '$outline' : Colors.secondary}
            pressStyle={{ opacity: 0.8 }}
          >
            {signing ? (
              <Spinner size="small" color={petition.isSigned ? '$onSurface' : 'white'} />
            ) : (
              <Text
                color={petition.isSigned ? '$onSurface' : 'white'}
                fontWeight="700"
                fontSize={16}
              >
                {petition.isSigned ? '❤️ Signé' : '🖊️ SIGNER'}
              </Text>
            )}
          </Button>
          <Button
            height={40}
            borderRadius={8}
            backgroundColor="transparent"
            borderWidth={1}
            borderColor="$primary"
            onPress={() => {}}
          >
            <MessageSquare size={16} color="$primary" />
            <Text color="$primary" fontWeight="600" fontSize={13} marginLeft="$2">
              Partager
            </Text>
          </Button>
        </YStack>
      </YStack>
    </SafeAreaView>
  );
}
