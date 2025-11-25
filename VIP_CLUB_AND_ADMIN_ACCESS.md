# VIP CLUB et Accès Admin - Documentation

## Badge VIP CLUB

### Qu'est-ce que le VIP CLUB ?
Le badge **VIP CLUB** est un badge légendaire qui donne accès à du contenu exclusif sur VaultArena.

### Avantages du VIP CLUB
- ✅ Accès à la section "Mes pronos" sur la page Profil
- ✅ Affichage détaillé de l'historique des prédictions
- ✅ Bonus multiplicateur VT : **x1.3**
- ✅ Accès aux stats avancées
- 👑 Badge légendaire avec icône couronne dorée

### Attribution du badge
Le badge VIP CLUB peut être attribué par :
- Les **FONDATEURS** dans le panneau Admin
- Les **ADMINS** dans le panneau Admin

Pour attribuer le badge :
1. Aller dans le panneau Admin (onglet "Badges")
2. Sélectionner l'utilisateur
3. Attribuer le badge "VIP CLUB"

### Code du badge
```
badge_key: 'vip_club'
display_name: 'VIP CLUB'
color: #FBBF24 (or jaune)
icon: 👑
rarity: legendary
```

---

## Accès Admin

### Qui peut voir le bouton ADMIN ?

Le bouton **ADMIN** est visible uniquement pour :
- ✅ Les utilisateurs avec le rôle **FOUNDER** (Fondateur)
- ✅ Les utilisateurs avec le badge **FOUNDER**
- ✅ Les utilisateurs avec le badge **ADMIN**

### Où apparaît le bouton ADMIN ?

1. **TopBar (Desktop)** - Barre de navigation en haut
   - Bouton rouge "ADMIN 🛡️"
   - Visible uniquement si l'utilisateur a les permissions

2. **BottomNav (Mobile)** - Barre de navigation en bas
   - Icône Shield rouge "Admin"
   - Visible uniquement pour les FONDATEURS

### Restrictions d'accès

La page `/admin` est protégée par :
- **ProtectedRoute** avec `requireAdmin={true}`
- Vérifie automatiquement les badges FOUNDER et ADMIN
- Redirection automatique vers `/` si non autorisé

---

## Section "Mes pronos" - Restriction VIP CLUB

### Comportement

**Sans badge VIP CLUB :**
- Message de verrouillage avec icône cadenas
- Explication claire : "Contenu VIP CLUB exclusif"
- Badge requis affiché : "Badge VIP CLUB requis"

**Avec badge VIP CLUB :**
- Affichage complet de l'historique des pronos
- Détails de chaque prédiction
- Résultats (gagné/perdu/en cours)
- VT gagnés ou perdus

### Localisation
Page : `/profil`
Section : "Mes pronos" (colonne de gauche)

---

## Attribution des rôles et badges

### Rôles disponibles
1. **founder** - Fondateur (accès complet)
2. **admin** - Administrateur (gestion limitée)
3. **member** - Membre standard

### Badges d'accès admin
1. **FONDATEUR** (founder)
   - Couleur : Or (#FFD700)
   - Icône : 👑
   - Rareté : Légendaire
   - Non assignable (réservé)

2. **ADMIN** (admin)
   - Couleur : Rouge (#EF4444)
   - Icône : 🛡️
   - Rareté : Épique
   - Assignable par fondateurs

3. **VIP CLUB** (vip_club)
   - Couleur : Or (#FBBF24)
   - Icône : 👑
   - Rareté : Légendaire
   - Assignable par fondateurs et admins

---

## Comment attribuer le rôle FOUNDER à un utilisateur

### Via SQL direct (Supabase)
```sql
UPDATE profiles
SET role = 'founder'
WHERE email = 'email@utilisateur.com';
```

### Via panneau Admin
1. Connexion en tant que fondateur
2. Aller dans Admin > Utilisateurs
3. Sélectionner l'utilisateur
4. Changer le rôle vers "FOUNDER"

---

## Sécurité

- ✅ Toutes les vérifications se font côté serveur (Supabase RLS)
- ✅ Les badges sont stockés en base de données
- ✅ Les permissions sont vérifiées à chaque requête
- ✅ Impossible de contourner les restrictions côté client
- ✅ Les routes admin sont protégées par ProtectedRoute

---

## Prochaines fonctionnalités VIP CLUB

Idées à implémenter :
- 📊 Statistiques avancées détaillées
- 📈 Graphiques de progression
- 🎯 Historique complet des pronos (pas seulement les 5 derniers)
- 💎 Accès prioritaire aux matchs PRIME
- 🎁 Bonus VT mensuels
- 🏆 Classement VIP exclusif
