
import React, { useRef, useState } from 'react';

import {
  SafeAreaView,
  View,
  Text,
  TextInput,
  Pressable,
  FlatList,
  StyleSheet,
} from 'react-native';

// 1. Types des données
type Categorie = 'Cours' | 'Transport' | 'Vie';

type Depense = {
  id: number;
  libelle: string;
  montant: number;
  categorie: Categorie;
  validee: boolean;
};

type Filtre = 'Toutes' | 'En attente';

// 2. Données initiales
const budget = 200;

const depensesInitiales: Depense[] = [
  {
    id: 1,
    libelle: 'Cahier',
    montant: 35,
    categorie: 'Cours',
    validee: true,
  },
  {
    id: 2,
    libelle: 'Transport',
    montant: 20,
    categorie: 'Transport',
    validee: false,
  },
  {
    id: 3,
    libelle: 'Livre',
    montant: 120,
    categorie: 'Cours',
    validee: true,
  },
  {
    id: 4,
    libelle: 'Café',
    montant: 15,
    categorie: 'Vie',
    validee: false,
  },
];

// 3. Composant principal
export default function App() {
  const [depenses, setDepenses] = useState<Depense[]>(depensesInitiales);

  const [libelle, setLibelle] = useState('');
  const [montant, setMontant] = useState('');
  const [categorie, setCategorie] = useState<Categorie>('Cours');

  const [erreur, setErreur] = useState('');
  const [filtre, setFiltre] = useState<Filtre>('Toutes');
  const [idEdition, setIdEdition] = useState<number | null>(null);

  const prochainId = useRef(5);

  // 4. Réinitialiser le formulaire
  const reinitialiser = () => {
    setLibelle('');
    setMontant('');
    setCategorie('Cours');
    setErreur('');
    setIdEdition(null);
  };

  // 5. Ajouter ou modifier une dépense
  const enregistrer = () => {
    const nom = libelle.trim();
    const valeurTexte = montant.trim().replace(',', '.');

    if (nom === '') {
      setErreur('Veuillez saisir un libellé.');
      return;
    }

    if (!/^\d+(\.\d{1,2})?$/.test(valeurTexte)) {
      setErreur('Montant invalide. Maximum deux chiffres après la virgule.');
      return;
    }

    const valeur = Number(valeurTexte);

    if (!Number.isFinite(valeur) || valeur <= 0) {
      setErreur('Le montant doit être supérieur à zéro.');
      return;
    }

    if (idEdition !== null) {
      setDepenses((ancien) =>
        ancien.map((d) =>
          d.id === idEdition
            ? { ...d, libelle: nom, montant: valeur, categorie }
            : d
        )
      );
    } else {
      const nouvelleDepense: Depense = {
        id: prochainId.current++,
        libelle: nom,
        montant: valeur,
        categorie,
        validee: false,
      };

      setDepenses((ancien) => [...ancien, nouvelleDepense]);
    }

    reinitialiser();
  };

  // 6. Changer le statut
  const changerStatut = (id: number) => {
    setDepenses((ancien) =>
      ancien.map((d) =>
        d.id === id ? { ...d, validee: !d.validee } : d
      )
    );
  };

  // 7. Supprimer une dépense
  const supprimer = (id: number) => {
    setDepenses((ancien) => ancien.filter((d) => d.id !== id));

    if (idEdition === id) {
      reinitialiser();
    }
  };

  // 8. Modifier une dépense
  const modifier = (depense: Depense) => {
    setLibelle(depense.libelle);
    setMontant(String(depense.montant));
    setCategorie(depense.categorie);
    setIdEdition(depense.id);
    setErreur('');
  };

  // 9. Calculer les statistiques
  const total = depenses.reduce((s, d) => s + d.montant, 0);

  const totalValide = depenses
    .filter((d) => d.validee)
    .reduce((s, d) => s + d.montant, 0);

  const totalAttente = depenses
    .filter((d) => !d.validee)
    .reduce((s, d) => s + d.montant, 0);

  const reste = budget - total;

  // 10. Filtrer les dépenses
  const depensesVisibles =
    filtre === 'Toutes'
      ? depenses
      : depenses.filter((d) => !d.validee);

  // 11. Afficher une carte de dépense
  const afficherDepense = ({ item }: { item: Depense }) => (
    <View style={styles.carte}>
      <View style={styles.infos}>
        <Text style={styles.nom}>{item.libelle}</Text>

        <Text style={styles.montant}>
          {item.montant.toFixed(2)} MAD
        </Text>

        <Text style={styles.details}>
          {item.categorie} | {item.validee ? 'Validée' : 'En attente'}
        </Text>
      </View>

      <View style={styles.actions}>
        <Pressable
          style={styles.boutonAction}
          onPress={() => changerStatut(item.id)}
        >
          <Text style={styles.texteAction}>
            {item.validee ? 'Attente' : 'Valider'}
          </Text>
        </Pressable>

        <Pressable
          style={styles.boutonModifier}
          onPress={() => modifier(item)}
        >
          <Text style={styles.texteAction}>Modifier</Text>
        </Pressable>

        <Pressable
          style={styles.boutonSupprimer}
          onPress={() => supprimer(item.id)}
        >
          <Text style={styles.texteAction}>Supprimer</Text>
        </Pressable>
      </View>
    </View>
  );

  // 12. Interface utilisateur
  return (
    <SafeAreaView style={styles.container}>
      <FlatList
        data={depensesVisibles}
        keyExtractor={(item) => String(item.id)}
        renderItem={afficherDepense}
        keyboardShouldPersistTaps="handled"
        contentContainerStyle={styles.contenu}
        ListHeaderComponent={
          <View>
            <Text style={styles.titre}>CampusBudget</Text>

            <Text style={styles.sousTitre}>
              Mes dépenses étudiantes
            </Text>

            {/* Statistiques */}
            <View style={styles.statistiques}>
              <Text style={styles.stat}>
                Nombre de dépenses : {depenses.length}
              </Text>

              <Text style={styles.stat}>
                Total : {total.toFixed(2)} MAD
              </Text>

              <Text style={styles.stat}>
                Validé : {totalValide.toFixed(2)} MAD
              </Text>

              <Text style={styles.stat}>
                En attente : {totalAttente.toFixed(2)} MAD
              </Text>

              <Text style={styles.budget}>
                {reste >= 0
                  ? `Budget restant : ${reste.toFixed(2)} MAD`
                  : `Budget dépassé de ${Math.abs(reste).toFixed(2)} MAD`}
              </Text>
            </View>

            {/* Formulaire */}
            <Text style={styles.label}>Libellé</Text>

            <TextInput
              style={styles.input}
              placeholder="Exemple : Cahier"
              value={libelle}
              onChangeText={setLibelle}
            />

            <Text style={styles.label}>Montant (MAD)</Text>

            <TextInput
              style={styles.input}
              placeholder="Exemple : 35"
              keyboardType="decimal-pad"
              value={montant}
              onChangeText={setMontant}
            />

            {/* Catégories */}
            <Text style={styles.label}>Catégorie</Text>

            <View style={styles.ligne}>
              {(['Cours', 'Transport', 'Vie'] as Categorie[]).map(
                (cat) => (
                  <Pressable
                    key={cat}
                    style={[
                      styles.boutonCategorie,
                      categorie === cat && styles.categorieActive,
                    ]}
                    onPress={() => setCategorie(cat)}
                  >
                    <Text
                      style={[
                        styles.texteCategorie,
                        categorie === cat && styles.texteActif,
                      ]}
                    >
                      {cat}
                    </Text>
                  </Pressable>
                )
              )}
            </View>

            {/* Message d'erreur */}
            {erreur !== '' && (
              <Text style={styles.erreur}>{erreur}</Text>
            )}

            {/* Boutons du formulaire */}
            <Pressable style={styles.boutonPrincipal} onPress={enregistrer}>
              <Text style={styles.texteBouton}>
                {idEdition !== null ? 'Enregistrer' : 'Ajouter'}
              </Text>
            </Pressable>

            {idEdition !== null && (
              <Pressable
                style={styles.boutonAnnuler}
                onPress={reinitialiser}
              >
                <Text style={styles.texteAnnuler}>Annuler</Text>
              </Pressable>
            )}

            {/* Filtres */}
            <Text style={styles.label}>Filtrer les dépenses</Text>

            <View style={styles.ligne}>
              {(['Toutes', 'En attente'] as Filtre[]).map((f) => (
                <Pressable
                  key={f}
                  style={[
                    styles.boutonFiltre,
                    filtre === f && styles.filtreActif,
                  ]}
                  onPress={() => setFiltre(f)}
                >
                  <Text
                    style={[
                      styles.texteFiltre,
                      filtre === f && styles.texteActif,
                    ]}
                  >
                    {f}
                  </Text>
                </Pressable>
              ))}
            </View>

            <Text style={styles.titreListe}>Liste des dépenses</Text>
          </View>
        }
        ListEmptyComponent={
          <Text style={styles.vide}>
            Aucune dépense à afficher.
          </Text>
        }
      />
    </SafeAreaView>
  );
}

// 13. Styles de l'application
const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#F2F6FC',
  },

  contenu: {
    padding: 18,
    paddingBottom: 35,
  },

  titre: {
    fontSize: 27,
    fontWeight: 'bold',
    color: '#003796',
    textAlign: 'center',
    marginTop: 15,
  },

  sousTitre: {
    textAlign: 'center',
    color: '#666',
    marginBottom: 18,
  },

  statistiques: {
    backgroundColor: '#E2ECFA',
    padding: 15,
    borderRadius: 12,
    marginBottom: 20,
  },

  stat: {
    fontSize: 15,
    marginBottom: 7,
    color: '#222',
  },

  budget: {
    fontSize: 16,
    fontWeight: 'bold',
    color: '#003796',
    marginTop: 5,
  },

  label: {
    fontSize: 15,
    fontWeight: 'bold',
    marginBottom: 7,
    marginTop: 10,
    color: '#222',
  },

  input: {
    backgroundColor: '#FFF',
    borderWidth: 1,
    borderColor: '#B8C9E0',
    borderRadius: 9,
    padding: 12,
    marginBottom: 8,
    fontSize: 15,
  },

  ligne: {
    flexDirection: 'row',
    gap: 8,
    marginBottom: 12,
  },

  boutonCategorie: {
    flex: 1,
    padding: 11,
    borderWidth: 1,
    borderColor: '#003796',
    borderRadius: 8,
    alignItems: 'center',
    backgroundColor: '#FFF',
  },

  categorieActive: {
    backgroundColor: '#003796',
  },

  texteCategorie: {
    color: '#003796',
    fontWeight: 'bold',
  },

  texteActif: {
    color: '#FFF',
  },

  boutonPrincipal: {
    backgroundColor: '#003796',
    padding: 14,
    borderRadius: 9,
    alignItems: 'center',
    marginTop: 8,
  },

  texteBouton: {
    color: '#FFF',
    fontSize: 16,
    fontWeight: 'bold',
  },

  boutonAnnuler: {
    padding: 10,
    alignItems: 'center',
  },

  texteAnnuler: {
    color: '#003796',
    fontWeight: 'bold',
  },

  erreur: {
    color: '#D00000',
    marginVertical: 8,
    fontWeight: 'bold',
  },

  boutonFiltre: {
    flex: 1,
    padding: 11,
    backgroundColor: '#FFF',
    borderWidth: 1,
    borderColor: '#003796',
    borderRadius: 8,
    alignItems: 'center',
  },

  filtreActif: {
    backgroundColor: '#003796',
  },

  texteFiltre: {
    color: '#003796',
    fontWeight: 'bold',
  },

  titreListe: {
    fontSize: 19,
    fontWeight: 'bold',
    color: '#003796',
    marginTop: 15,
    marginBottom: 12,
  },

  carte: {
    backgroundColor: '#FFF',
    padding: 13,
    borderRadius: 10,
    marginBottom: 12,
    borderLeftWidth: 4,
    borderLeftColor: '#003796',
  },

  infos: {
    marginBottom: 10,
  },

  nom: {
    fontSize: 17,
    fontWeight: 'bold',
    color: '#003796',
  },

  montant: {
    fontSize: 16,
    fontWeight: 'bold',
    marginTop: 4,
  },

  details: {
    color: '#666',
    marginTop: 4,
  },

  actions: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 7,
  },

  boutonAction: {
    backgroundColor: '#16834A',
    padding: 9,
    borderRadius: 6,
  },

  boutonModifier: {
    backgroundColor: '#D58A00',
    padding: 9,
    borderRadius: 6,
  },

  boutonSupprimer: {
    backgroundColor: '#C62828',
    padding: 9,
    borderRadius: 6,
  },

  texteAction: {
    color: '#FFF',
    fontWeight: 'bold',
    fontSize: 12,
  },

  vide: {
    textAlign: 'center',
    color: '#777',
    marginTop: 20,
    fontSize: 15,
  },
});
