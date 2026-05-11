/**
 * miShine – AddSheepCard
 * Formulaire d'ajout de membre avec photo de profil
 */

import { useAppTheme } from '@/lib/context/ThemeContext'
import { db } from '@/lib/database/db'
import { sheeps } from '@/lib/database/schema'
import { activityService } from '@/lib/services/activityService'
import * as FileSystem from 'expo-file-system/legacy'
import * as ImagePicker from 'expo-image-picker'
import { eq } from 'drizzle-orm'
import React, { useState, useEffect } from 'react'
import {
    ActionSheetIOS,
    ActivityIndicator,
    Alert,
    Image,
    Platform,
    Pressable,
    ScrollView,
    StyleSheet,
    Text,
    TextInput,
    View,
} from 'react-native'
import { Sheet } from 'tamagui'
import { useAppColors } from '../../app/utils/styles'

// ── Types ─────────────────────────────────────────────────────────────────────

interface AddSheepCardProps {
    visible: boolean
    onClose: () => void
    onUserAdded: () => void
    memberToEdit?: any
}

type SexeType   = 'homme' | 'femme'
type StatusType = 'actif' | 'inactif'
type RoleType   = 'Tsotra' | 'Choral' | 'Securité' | 'Interceseur' | 'Accueil' | 'Diakona' | 'Assistant' | 'Staff'

const ROLES: RoleType[] = ['Tsotra', 'Choral', 'Securité', 'Interceseur', 'Accueil', 'Diakona', 'Assistant', 'Staff']

// ── Utilitaire : sauvegarde locale de la photo ────────────────────────────────

async function savePhotoLocally(tempUri: string): Promise<string> {
    const dir = `${FileSystem.documentDirectory}members/`
    await FileSystem.makeDirectoryAsync(dir, { intermediates: true })

    const ext      = tempUri.split('.').pop() ?? 'jpg'
    const fileName = `member_${Date.now()}.${ext}`
    const destPath = `${dir}${fileName}`

    await FileSystem.copyAsync({ from: tempUri, to: destPath })
    return destPath
}

// ── Sous-composants ───────────────────────────────────────────────────────────

function SectionLabel({ label }: { label: string }) {
    const COLORS = useAppColors()
    return (
        <Text style={[sl.text, { color: COLORS.textMuted }]}>{label}</Text>
    )
}
const sl = StyleSheet.create({
    text: { fontSize: 10.5, fontWeight: '700', letterSpacing: 1.8, textTransform: 'uppercase', marginBottom: 8, marginTop: 4 },
})

function Field({ label, value, onChange, placeholder, keyboardType = 'default', multiline = false }: {
    label: string; value: string; onChange: (v: string) => void
    placeholder?: string; keyboardType?: any; multiline?: boolean
}) {
    const COLORS = useAppColors()
    return (
        <View style={{ marginBottom: 14 }}>
            <SectionLabel label={label} />
            <TextInput
                value={value}
                onChangeText={onChange}
                placeholder={placeholder}
                placeholderTextColor={COLORS.textMuted}
                keyboardType={keyboardType}
                multiline={multiline}
                style={[
                    fld.input,
                    { color: COLORS.textPrimary, backgroundColor: COLORS.bg, borderColor: COLORS.borderBlue },
                    multiline && { height: 80, textAlignVertical: 'top' },
                ]}
            />
        </View>
    )
}
const fld = StyleSheet.create({
    input: { borderRadius: 12, borderWidth: 1, paddingHorizontal: 14, paddingVertical: 11, fontSize: 14 },
})

function ChipRow<T extends string>({ options, selected, onSelect, colorActive }: {
    options: T[]; selected: T | null; onSelect: (v: T) => void; colorActive: string
}) {
    const COLORS = useAppColors()
    return (
        <View style={cr.row}>
            {options.map(opt => (
                <Pressable
                    key={opt}
                    onPress={() => onSelect(opt)}
                    style={[
                        cr.chip,
                        { borderColor: selected === opt ? colorActive : COLORS.borderBlue },
                        selected === opt && { backgroundColor: colorActive + '22' },
                    ]}
                >
                    <Text style={[cr.chipText, { color: selected === opt ? colorActive : COLORS.textSecondary }]}>
                        {opt}
                    </Text>
                </Pressable>
            ))}
        </View>
    )
}
const cr = StyleSheet.create({
    row:      { flexDirection: 'row', flexWrap: 'wrap', gap: 8 },
    chip:     { borderWidth: 1, borderRadius: 20, paddingHorizontal: 14, paddingVertical: 7 },
    chipText: { fontSize: 12, fontWeight: '600' },
})

// ── Composant principal ───────────────────────────────────────────────────────

export function AddSheepCard({ visible, onClose, onUserAdded, memberToEdit }: AddSheepCardProps) {
    const COLORS   = useAppColors()
    const { isDark } = useAppTheme()

    // Form state
    const [name,        setName       ] = useState('')
    const [contact,     setContact    ] = useState('')
    const [adress,      setAdress     ] = useState('')
    const [description, setDescription] = useState('')
    const [sexe,        setSexe       ] = useState<SexeType | null>(null)
    const [status,      setStatus     ] = useState<StatusType>('actif')
    const [role,        setRole       ] = useState<RoleType | null>(null)
    const [photoUri,    setPhotoUri   ] = useState<string | null>(null)
    const [saving,      setSaving     ] = useState(false)

    useEffect(() => {
        if (visible) {
            if (memberToEdit) {
                setName(memberToEdit.name || '')
                setContact(memberToEdit.contact || '')
                setAdress(memberToEdit.adress || '')
                setDescription(memberToEdit.description || '')
                setSexe((memberToEdit.sexe as SexeType) || null)
                setStatus((memberToEdit.status as StatusType) || 'actif')
                setRole((memberToEdit.role as RoleType) || null)
                setPhotoUri(memberToEdit.photoUrl || null)
            } else {
                reset()
            }
        }
    }, [visible, memberToEdit])

    // ── Picker de photo ──────────────────────────────────────────────────────

    const requestAndPick = async (source: 'gallery' | 'camera') => {
        if (source === 'gallery') {
            const { status } = await ImagePicker.requestMediaLibraryPermissionsAsync()
            if (status !== 'granted') {
                Alert.alert('Permission refusée', "Veuillez autoriser l'accès à la galerie dans les paramètres.")
                return
            }
            const result = await ImagePicker.launchImageLibraryAsync({
                mediaTypes: ImagePicker.MediaTypeOptions.Images,
                allowsEditing: true,
                aspect: [1, 1],
                quality: 0.85,
            })
            if (!result.canceled) setPhotoUri(result.assets[0].uri)
        } else {
            const { status } = await ImagePicker.requestCameraPermissionsAsync()
            if (status !== 'granted') {
                Alert.alert('Permission refusée', "Veuillez autoriser l'accès à la caméra dans les paramètres.")
                return
            }
            const result = await ImagePicker.launchCameraAsync({
                allowsEditing: true,
                aspect: [1, 1],
                quality: 0.85,
            })
            if (!result.canceled) setPhotoUri(result.assets[0].uri)
        }
    }

    const handlePickPhoto = () => {
        if (Platform.OS === 'ios') {
            ActionSheetIOS.showActionSheetWithOptions(
                { options: ['Annuler', '📷 Prendre une photo', '🖼️ Depuis la galerie'], cancelButtonIndex: 0 },
                (idx) => {
                    if (idx === 1) requestAndPick('camera')
                    if (idx === 2) requestAndPick('gallery')
                }
            )
        } else {
            Alert.alert('Photo de profil', 'Choisissez une source', [
                { text: 'Annuler', style: 'cancel' },
                { text: '📷 Prendre une photo', onPress: () => requestAndPick('camera') },
                { text: '🖼️ Depuis la galerie', onPress: () => requestAndPick('gallery') },
            ])
        }
    }

    // ── Réinitialisation ─────────────────────────────────────────────────────

    const reset = () => {
        setName(''); setContact(''); setAdress('')
        setDescription(''); setSexe(null); setStatus('actif')
        setRole(null); setPhotoUri(null)
    }

    const handleClose = () => {
        reset()
        onClose()
    }

    // ── Sauvegarde ───────────────────────────────────────────────────────────

    const handleSave = async () => {
        if (!name.trim())  return Alert.alert('Champ requis', 'Le nom est obligatoire.')
        if (!sexe)         return Alert.alert('Champ requis', 'Veuillez sélectionner le genre.')

        setSaving(true)
        try {
            // 1. Copie de la photo dans le stockage permanent
            let savedPhotoUrl: string | null = null
            if (photoUri && photoUri !== memberToEdit?.photoUrl) {
                savedPhotoUrl = await savePhotoLocally(photoUri)
            } else if (photoUri === memberToEdit?.photoUrl) {
                savedPhotoUrl = memberToEdit.photoUrl
            }

            // 2. Insertion ou Update Drizzle
            if (memberToEdit) {
                await db.update(sheeps).set({
                    name:        name.trim(),
                    contact:     contact.trim()     || '',
                    adress:      adress.trim()       || '',
                    description: description.trim()  || '',
                    sexe,
                    status,
                    role:        role ?? 'Tsotra',
                    photoUrl:    savedPhotoUrl,
                }).where(eq(sheeps.id, memberToEdit.id))

                await activityService.logActivity("✏️", `Profil mis à jour : ${name.trim()}`);
            } else {
                await db.insert(sheeps).values({
                    name:        name.trim(),
                    contact:     contact.trim()     || '',
                    adress:      adress.trim()       || '',
                    description: description.trim()  || '',
                    sexe,
                    status,
                    role:        role ?? 'Tsotra',
                    photoUrl:    savedPhotoUrl,
                })
                await activityService.logActivity("👤", `Nouveau membre : ${name.trim()}`);
            }

            reset()
            onUserAdded()
        } catch (err) {
            console.error('AddSheepCard – save error:', err)
            Alert.alert('Erreur', "Impossible d'enregistrer le membre.")
        } finally {
            setSaving(false)
        }
    }

    // ── Variables visuelles ──────────────────────────────────────────────────

    const isHomme      = sexe === 'homme'
    const avatarBg     = sexe ? (isHomme ? 'rgba(52,152,219,0.18)' : 'rgba(233,30,99,0.18)') : COLORS.bgCard
    const avatarBorder = sexe ? (isHomme ? 'rgba(52,152,219,0.5)'  : 'rgba(233,30,99,0.5)' ) : COLORS.borderBlue
    const genderEmoji  = sexe ? (isHomme ? '👨' : '👩') : null

    // ── Render ───────────────────────────────────────────────────────────────

    return (
        <Sheet
            modal
            open={visible}
            onOpenChange={(v:any) => { if (!v) handleClose() }}
            snapPoints={[92]}
            dismissOnSnapToBottom
        >
            <Sheet.Overlay
                enterStyle={{ opacity: 0 }}
                exitStyle={{ opacity: 0 }}
                backgroundColor="rgba(0,0,0,0.7)"
            />

            <Sheet.Frame
                backgroundColor={COLORS.bgCard}
                borderTopLeftRadius={28}
                borderTopRightRadius={28}
                padding="$0"
            >
                <Sheet.Handle
                    backgroundColor={isDark ? 'rgba(255,255,255,0.2)' : 'rgba(0,0,0,0.12)'}
                    marginTop={10}
                />

                {/* ── Header ── */}
                <View style={[sc.header, { borderBottomColor: COLORS.borderBlue }]}>
                    <Text style={[sc.title, { color: COLORS.textPrimary }]}>{memberToEdit ? 'Modifier le membre' : 'Nouveau membre'}</Text>
                    <Pressable onPress={handleClose} style={[sc.closeBtn, { backgroundColor: COLORS.bg, borderColor: COLORS.borderBlue }]}>
                        <Text style={{ color: COLORS.textMuted, fontSize: 16 }}>✕</Text>
                    </Pressable>
                </View>

                <ScrollView
                    showsVerticalScrollIndicator={false}
                    keyboardShouldPersistTaps="handled"
                    contentContainerStyle={sc.scroll}
                >
                    {/* ── Zone photo ── */}
                    <View style={sc.photoSection}>
                        <Pressable onPress={handlePickPhoto} style={sc.photoTouchable}>
                            <View style={[sc.photoWrap, { backgroundColor: avatarBg, borderColor: avatarBorder }]}>
                                {photoUri ? (
                                    <Image source={{ uri: photoUri }} style={sc.photoImage} />
                                ) : (
                                    <View style={sc.photoPlaceholder}>
                                        {name ? (
                                            <Text style={[sc.photoInitial, { color: sexe ? (isHomme ? '#3498DB' : '#E91E63') : COLORS.textMuted }]}>
                                                {name.charAt(0).toUpperCase()}
                                            </Text>
                                        ) : (
                                            <Text style={sc.photoIcon}>📷</Text>
                                        )}
                                    </View>
                                )}
                                {/* Emoji genre : badge bas-droite */}
                                {genderEmoji && (
                                    <View style={[sc.genderBadge, { backgroundColor: isDark ? 'rgba(8,15,36,0.85)' : 'rgba(255,255,255,0.92)' }]}>
                                        <Text style={sc.genderEmoji}>{genderEmoji}</Text>
                                    </View>
                                )}
                            </View>
                            {/* Bouton caméra overlay */}
                            <View style={[sc.cameraOverlay, { backgroundColor: COLORS.accent }]}>
                                <Text style={{ fontSize: 12 }}>📷</Text>
                            </View>
                        </Pressable>
                        <Text style={[sc.photoHint, { color: COLORS.textMuted }]}>
                            Appuyez pour ajouter une photo
                        </Text>
                        <View style={sc.sourceButtons}>
                            <Pressable onPress={() => requestAndPick('camera')} style={[sc.srcBtn, { borderColor: COLORS.borderBlue, backgroundColor: COLORS.bg }]}>
                                <Text style={sc.srcBtnIcon}>📷</Text>
                                <Text style={[sc.srcBtnText, { color: COLORS.textSecondary }]}>Caméra</Text>
                            </Pressable>
                            <Pressable onPress={() => requestAndPick('gallery')} style={[sc.srcBtn, { borderColor: COLORS.borderBlue, backgroundColor: COLORS.bg }]}>
                                <Text style={sc.srcBtnIcon}>🖼️</Text>
                                <Text style={[sc.srcBtnText, { color: COLORS.textSecondary }]}>Galerie</Text>
                            </Pressable>
                        </View>
                    </View>

                    {/* ── Formulaire ── */}
                    <View style={[sc.formCard, { backgroundColor: COLORS.bg, borderColor: COLORS.borderBlue }]}>
                        <Field label="Nom complet *" value={name} onChange={setName} placeholder="Ex : Jean Rakoto" />
                        <Field label="Contact" value={contact} onChange={setContact} placeholder="+261 34 00 000 00" keyboardType="phone-pad" />
                        <Field label="Adresse" value={adress} onChange={setAdress} placeholder="Ville, quartier" />
                        <Field label="Description / Notes" value={description} onChange={setDescription} placeholder="Notes sur ce membre…" multiline />
                    </View>

                    {/* ── Genre ── */}
                    <View style={[sc.formCard, { backgroundColor: COLORS.bg, borderColor: COLORS.borderBlue }]}>
                        <SectionLabel label="Genre *" />
                        <ChipRow<SexeType>
                            options={['homme', 'femme']}
                            selected={sexe}
                            onSelect={setSexe}
                            colorActive={isHomme ? '#3498DB' : '#E91E63'}
                        />
                    </View>

                    {/* ── Statut ── */}
                    <View style={[sc.formCard, { backgroundColor: COLORS.bg, borderColor: COLORS.borderBlue }]}>
                        <SectionLabel label="Statut" />
                        <ChipRow<StatusType>
                            options={['actif', 'inactif']}
                            selected={status}
                            onSelect={setStatus}
                            colorActive={status === 'actif' ? '#34C98A' : '#E74C3C'}
                        />
                    </View>

                    {/* ── Rôle ── */}
                    <View style={[sc.formCard, { backgroundColor: COLORS.bg, borderColor: COLORS.borderBlue }]}>
                        <SectionLabel label="Rôle / Service" />
                        <ChipRow<RoleType>
                            options={ROLES}
                            selected={role}
                            onSelect={setRole}
                            colorActive={COLORS.gold}
                        />
                    </View>

                    {/* ── Bouton sauvegarder ── */}
                    <Pressable
                        onPress={handleSave}
                        disabled={saving}
                        style={[sc.saveBtn, { backgroundColor: saving ? COLORS.borderBlue : COLORS.gold }]}
                    >
                        {saving ? (
                            <ActivityIndicator color="#fff" size="small" />
                        ) : (
                            <Text style={sc.saveBtnText}>Enregistrer le membre</Text>
                        )}
                    </Pressable>

                    <View style={{ height: 40 }} />
                </ScrollView>
            </Sheet.Frame>
        </Sheet>
    )
}

// ── Styles ────────────────────────────────────────────────────────────────────

const sc = StyleSheet.create({
    header: {
        flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between',
        paddingHorizontal: 20, paddingVertical: 16, borderBottomWidth: 1,
    },
    title:    { fontSize: 18, fontWeight: '800' },
    closeBtn: { width: 34, height: 34, borderRadius: 17, borderWidth: 1, alignItems: 'center', justifyContent: 'center' },
    scroll:   { paddingHorizontal: 16, paddingTop: 20, paddingBottom: 40 },

    // ── Zone photo ──
    photoSection:  { alignItems: 'center', marginBottom: 20 },
    photoTouchable: { position: 'relative', marginBottom: 8 },
    photoWrap: {
        width: 100, height: 100, borderRadius: 28,
        borderWidth: 2, alignItems: 'center', justifyContent: 'center', overflow: 'hidden',
    },
    photoImage:      { width: 100, height: 100, borderRadius: 28 },
    photoPlaceholder: { alignItems: 'center', justifyContent: 'center', width: '100%', height: '100%' },
    photoInitial:    { fontSize: 38, fontWeight: '800' },
    photoIcon:       { fontSize: 32 },
    photoHint:       { fontSize: 11, marginBottom: 12 },

    // Badge genre bas-droite (dans la zone photo)
    genderBadge: {
        position: 'absolute', bottom: -4, right: -4,
        width: 24, height: 24, borderRadius: 12,
        alignItems: 'center', justifyContent: 'center',
        borderWidth: 1.5, borderColor: 'rgba(255,255,255,0.2)',
        elevation: 4,
    },
    genderEmoji: { fontSize: 13, lineHeight: 16 },

    // Bouton caméra overlay
    cameraOverlay: {
        position: 'absolute', bottom: -4, right: -4,
        width: 28, height: 28, borderRadius: 14,
        alignItems: 'center', justifyContent: 'center',
        elevation: 4,
    },

    sourceButtons: { flexDirection: 'row', gap: 10 },
    srcBtn:     { flexDirection: 'row', alignItems: 'center', gap: 6, borderWidth: 1, borderRadius: 12, paddingHorizontal: 16, paddingVertical: 8 },
    srcBtnIcon: { fontSize: 14 },
    srcBtnText: { fontSize: 12, fontWeight: '600' },

    // ── Cartes de formulaire ──
    formCard: { borderRadius: 16, borderWidth: 1, padding: 16, marginBottom: 14 },

    // ── Bouton sauvegarder ──
    saveBtn:     { borderRadius: 14, paddingVertical: 15, alignItems: 'center', justifyContent: 'center', marginTop: 8 },
    saveBtnText: { fontSize: 15, fontWeight: '800', color: '#080F24' },
})