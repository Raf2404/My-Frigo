# 🧊 Mon Frigo

App web (PWA) pour gérer son frigo, ses dates de péremption et ses recettes — design pastel, joyeux et cocooning.

## Fonctionnalités
- **Accueil** : nombre d'aliments, frais / bientôt périmés / périmés, aliments à consommer en priorité, idées de recettes avec ce qui va périmer, recettes faisables, score anti‑gaspi.
- **Frigo** : un vrai frigo illustré (congélateur, étagères, bac à légumes). Ajout d'un aliment avec emoji (deviné automatiquement) ou photo, nom, date de péremption, quantité, catégorie et recettes liées.
- **Recettes** : carnet de recettes (photo/emoji, temps, personnes, ingrédients, étapes, favoris). Détection automatique des ingrédients présents dans le frigo, ajout des manquants aux courses, bouton « Je l'ai cuisinée ».
- **Courses** : liste de courses, et « → Frigo » pour ranger directement un article acheté.
- **Code couleur** : icônes vertes (frais), orange (bientôt), rouge foncé (à manger vite).
- **Recette conseil du jour** : celle qui sauve le plus d'aliments proches de la péremption.
- **Aliments ouverts** : « Je l'ai ouvert » raccourcit la date (ex. lait : 5 jours).
- **Dépenses (mini Tricount)** : catégories avec icônes, payé par, répartition moitié / tout pour l'un / personnalisée (€ ou %), solde, remboursements partiels.
- **Synchro à deux téléphones** via le dépôt privé `my-frigo-database` (fichier `data.json`), toutes les 15 s.
- Sauvegarde / restauration des données, fonctionne hors connexion.

## Activer la synchro
1. github.com → Settings → Developer settings → Personal access tokens → **Fine-grained tokens** → Generate new token.
2. Repository access : **Only select repositories** → `my-frigo-database`. Permissions : **Contents → Read and write**.
3. Dans l'app : ⚙️ → ☁️ Synchro → colle le jeton → Connecter.
4. « Envoyer le code à Léa » : elle colle le code dans ⚙️ → ☁️ Synchro sur son téléphone.

## Installer sur iPhone
1. Ouvre l'URL GitHub Pages dans **Safari**.
2. Touche **Partager** → **Sur l'écran d'accueil**.

Les données sont enregistrées localement sur l'appareil.
