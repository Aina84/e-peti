import { Colors } from '@/constants/Colors';
import { petitionService } from '@/lib/services/petitionService';
import { categoryService } from '@/lib/services/categoryService';
import { Petition, Category } from '@/types';
import { Search as SearchIcon, X } from '@tamagui/lucide-icons';
import { useRouter } from 'expo-router';
import { useEffect, useState } from 'react';
import { SafeAreaView } from 'react-native-safe-area-context';
import {
    Button,
    Card,
    Image,
    Input,
    ScrollView,
    Spinner,
    Text,
    XStack,
    YStack,
} from 'tamagui';

/**
 * Search Screen - Query and filter petitions
 */
export default function SearchScreen() {
  const router = useRouter();
  const [searchQuery, setSearchQuery] = useState('');
  const [categories, setCategories] = useState<Category[]>([]);
  const [selectedCategory, setSelectedCategory] = useState<string | null>(null);
  const [results, setResults] = useState<Petition[]>([]);
  const [loading, setLoading] = useState(false);
  const [loadingCats, setLoadingCats] = useState(true);
  const [page, setPage] = useState(1);

  useEffect(() => {
    loadCategories();
  }, []);

  useEffect(() => {
    performSearch();
  }, [searchQuery, selectedCategory, page]);

  const loadCategories = async () => {
    try {
      setLoadingCats(true);
      const data = await categoryService.list();
      setCategories(data);
    } catch (err) {
      console.error('Error loading categories:', err);
    } finally {
      setLoadingCats(false);
    }
  };

  const performSearch = async () => {
    try {
      setLoading(true);
      const response = await petitionService.list({
        page,
        category: selectedCategory || undefined,
        search: searchQuery,
      });
      // petitionService.list already returns response.data or {results: [], ...}
      // but let's be double sure about the extraction
      setResults(response.results || []);
    } catch (err) {
      console.error('Search error:', err);
    } finally {
      setLoading(false);
    }
  };

  const handleClearSearch = () => {
    setSearchQuery('');
    setSelectedCategory(null);
    setPage(1);
  };

  const handleCategoryPress = (categoryId: string) => {
    setSelectedCategory(selectedCategory === categoryId ? null : categoryId);
    setPage(1);
  };

  const handlePetitionPress = (id: string) => {
    router.push(`/petition/${id}`);
  };

  return (
    <SafeAreaView edges={['top']} style={{ flex: 1, backgroundColor: Colors.surface }}>
      <ScrollView backgroundColor="$surface" flex={1}>
        <YStack padding="$4" gap="$4">
          {/* Search Input */}
          <XStack
            gap="$2"
            alignItems="center"
            backgroundColor="$surfaceContainer"
            borderRadius={8}
            paddingHorizontal="$3"
            height={44}
            borderWidth={1}
            borderColor="$outline"
          >
            <SearchIcon size={20} color="$onSurfaceVariant" />
            <Input
              flex={1}
              placeholder="Rechercher des pétitions..."
              value={searchQuery}
              onChangeText={setSearchQuery}
              borderWidth={0}
              backgroundColor="transparent"
              color="$onSurface"
              placeholderTextColor="$onSurfaceVariant"
              height={44}
            />
            {searchQuery.length > 0 && (
              <Button
                onPress={handleClearSearch}
                size="$2"
                circular
                backgroundColor="transparent"
                pressStyle={{ opacity: 0.5 }}
              >
                <X size={16} color="$onSurfaceVariant" />
              </Button>
            )}
          </XStack>

          {/* Categories Horizontal Scroll */}
          <YStack gap="$2">
            <Text fontSize={12} fontWeight="600" color="$onSurface">
              Catégories
            </Text>
            <XStack gap="$2" flexWrap="wrap">
              {loadingCats ? (
                <Spinner size="small" color="$primary" />
              ) : categories.map((cat) => (
                <Button
                  key={cat.id}
                  size="$2.5"
                  borderRadius={16}
                  backgroundColor={selectedCategory === cat.id ? '$primary' : '$surfaceContainer'}
                  onPress={() => handleCategoryPress(cat.id)}
                  pressStyle={{ opacity: 0.8 }}
                >
                  <Text
                    fontSize={11}
                    fontWeight="600"
                    color={selectedCategory === cat.id ? '$onPrimary' : '$onSurface'}
                  >
                    {cat.name}
                  </Text>
                </Button>
              ))}
            </XStack>
          </YStack>

          {/* Results */}
          <YStack gap="$3">
            {loading ? (
              <YStack alignItems="center" padding="$8">
                <Spinner color="$primary" />
              </YStack>
            ) : (results?.length || 0) === 0 ? (
              <Card padding="$4" backgroundColor="$surfaceContainer">
                <Text color="$onSurfaceVariant" textAlign="center">
                  {searchQuery || selectedCategory
                    ? 'Aucune pétition trouvée'
                    : 'Commencez à chercher des pétitions'}
                </Text>
              </Card>
            ) : (
              <YStack gap="$3">
                <Text fontSize={12} color="$onSurfaceVariant" fontWeight="500">
                  {results?.length || 0} résultat{(results?.length || 0) > 1 ? 's' : ''}
                </Text>
                {results?.map((petition) => (
                  <PetitionSearchCard
                    key={petition.id}
                    petition={petition}
                    onPress={() => handlePetitionPress(petition.id)}
                  />
                ))}
              </YStack>
            )}
          </YStack>
        </YStack>
      </ScrollView>
    </SafeAreaView>
  );
}

/**
 * Petition Search Card Component
 */
function PetitionSearchCard({
  petition,
  onPress,
}: {
  petition: Petition;
  onPress: () => void;
}) {
  return (
    <Card
      onPress={onPress}
      padding="$3"
      backgroundColor="$surfaceContainer"
      borderRadius={12}
      pressStyle={{ opacity: 0.8 }}
    >
      <XStack gap="$3">
        {petition.coverImage ? (
          <Image
            source={{ uri: petition.coverImage }}
            width={80}
            height={80}
            borderRadius={8}
          />
        ) : (
          <YStack
            width={80}
            height={80}
            borderRadius={8}
            backgroundColor="$surfaceContainerLow"
            alignItems="center"
            justifyContent="center"
          >
            <Text fontSize={24}>📝</Text>
          </YStack>
        )}
        <YStack flex={1} gap="$1" justifyContent="center">
          <Text fontSize={11} fontWeight="600" color="$primary" textTransform="uppercase">
            {petition.category.name}
          </Text>
          <Text fontSize={13} fontWeight="700" color="$onSurface" numberOfLines={2}>
            {petition.title}
          </Text>
          <XStack gap="$2" alignItems="center">
            <Text fontSize={11} color="$onSurfaceVariant">
              {petition.signatureCount.toLocaleString()} signatures
            </Text>
          </XStack>
        </YStack>
      </XStack>
    </Card>
  );
}
