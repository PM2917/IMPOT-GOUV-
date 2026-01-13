# Simulateur d'impôt sur le revenu - France

Un site web HTML simple et pédagogique pour estimer votre impôt sur le revenu et découvrir des leviers d'optimisation fiscale **strictement légaux**.

## 🎯 Objectif

- Permettre aux particuliers d'estimer leur impôt sur le revenu
- Proposer des pistes d'optimisation fiscale légales (déductions, crédits/réductions d'impôt)
- Pédagogie uniquement : aucune fraude, aucune dissimulation

## 🚀 Technologies

- **HTML5** - Structure du site
- **CSS3** - Styling moderne et responsive
- **JavaScript vanilla** - Calculs et logique métier
- **Aucune dépendance** : site 100% statique, fonctionne sans serveur

## 📋 Fonctionnalités

### Pages

1. **index.html** - Page d'accueil
   - Présentation du simulateur
   - Explication du fonctionnement
   - Bouton pour lancer la simulation

2. **simulateur.html** - Formulaire de simulation
   - Formulaire de saisie :
     - Année fiscale (2023 ou 2024)
     - Situation familiale (célibataire, marié, pacsé, divorcé)
     - Nombre d'enfants à charge
     - Revenus annuels bruts
     - Charges déductibles (PER, pensions) - optionnel
     - Frais réels (pour comparaison avec abattement 10%) - optionnel
     - Réductions d'impôt (dons, emploi à domicile) - optionnel

3. **resultats.html** - Affichage des résultats
   - Impôt estimé
   - Taux moyen et marginal
   - Explication détaillée du calcul
   - Suggestions d'optimisation légales :
     - Abattement 10% vs frais réels
     - Versement PER
     - Dons aux associations
     - Emploi à domicile

## 🧮 Moteur de calcul

Le calcul de l'impôt est géré par le fichier `taxEngine.js` qui :

- Utilise les barèmes fiscaux intégrés (2023 et 2024)
- Calcule l'impôt basé sur le quotient familial
- Prend en compte les abattements, déductions et réductions d'impôt
- Propose des optimisations légales automatiques

### Barèmes fiscaux 2024

- 0% : jusqu'à 11 294 €
- 11% : de 11 294 € à 28 797 €
- 30% : de 28 797 € à 82 341 €
- 41% : de 82 341 € à 177 106 €
- 45% : au-delà de 177 106 €

## 🛠️ Installation et utilisation

### Option 1 : Ouvrir directement dans le navigateur

1. Double-cliquez sur `index.html` pour ouvrir le site dans votre navigateur
2. C'est tout ! Le site fonctionne sans serveur

### Option 2 : Utiliser un serveur local (recommandé)

Pour éviter les problèmes de CORS, vous pouvez utiliser un serveur local simple :

**Avec Python 3 :**
```bash
python -m http.server 8000
```

**Avec Node.js (si installé) :**
```bash
npx http-server
```

**Avec PHP :**
```bash
php -S localhost:8000
```

Puis ouvrez `http://localhost:8000` dans votre navigateur.

### Option 3 : Hébergement statique

Le site peut être hébergé sur n'importe quel service d'hébergement statique :
- GitHub Pages
- Netlify
- Vercel
- Surge.sh
- etc.

## 📁 Structure du projet

```
.
├── index.html              # Page d'accueil
├── simulateur.html          # Page du simulateur
├── resultats.html          # Page des résultats
├── styles.css              # Styles CSS
├── taxEngine.js            # Moteur de calcul fiscal
├── resultats.js            # Script d'affichage des résultats
├── data/
│   ├── taxBrackets2023.json # Barèmes fiscaux 2023 (référence)
│   └── taxBrackets2024.json # Barèmes fiscaux 2024 (référence)
└── README.md
```

## ⚠️ Avertissement légal

**Cette simulation est indicative et ne remplace pas l'administration fiscale.**

- Les calculs sont simplifiés et peuvent différer de votre déclaration réelle
- Consultez un professionnel pour des conseils personnalisés
- Aucune donnée n'est stockée (tout est calculé côté client)
- Ce simulateur a uniquement un but pédagogique

## 🔒 Confidentialité

- **Aucune collecte de données** : toutes les informations restent sur votre appareil
- **Aucun stockage serveur** : les calculs sont effectués côté client uniquement
- **Pas de cookies** : le site ne nécessite aucune authentification
- **Pas de tracking** : aucune analyse de trafic ou données personnelles

## 📚 Optimisations proposées

Le simulateur suggère automatiquement des optimisations légales :

1. **Frais réels vs abattement 10%** : Si vos frais réels dépassent l'abattement forfaitaire
2. **Versement PER** : Réduction du revenu imposable via un Plan d'Épargne Retraite
3. **Dons aux associations** : Réduction d'impôt de 66% (plafonnée à 20% de l'impôt)
4. **Emploi à domicile** : Réduction d'impôt de 50% sur les dépenses déclarées

## 🎨 Design

Le site utilise un design moderne et responsive :
- Compatible mobile, tablette et desktop
- Palette de couleurs professionnelle
- Interface claire et intuitive
- Avertissements légaux bien visibles

## 🤝 Contribution

Ce projet est un outil pédagogique. Les contributions sont les bienvenues pour améliorer la précision des calculs ou ajouter de nouvelles fonctionnalités.

## 📄 Licence

Ce projet est fourni à titre éducatif et informatif.
# IMPOT-GOUV-
