import fr from "../../../messages/fr.json";

const ACTIONS: Record<string, string> = {
  login: "Connexion",
  logout: "Déconnexion",
  "password.change": "Mot de passe modifié",
  "profile.update": "Profil mis à jour",
  "project.create": "Projet créé",
  "project.update": "Projet modifié",
  "project.publish": "Projet publié",
  "project.unpublish": "Projet dépublié",
  "project.delete": "Projet supprimé",
  "category.create": "Catégorie créée",
  "category.update": "Catégorie modifiée",
  "category.delete": "Catégorie supprimée",
  "service.create": "Service créé",
  "service.update": "Service modifié",
  "service.delete": "Service supprimé",
  "quote.status": "Statut de devis modifié",
  "quote.note": "Note ajoutée à un devis",
  "quote.delete": "Devis supprimé",
  "message.status": "Statut de message modifié",
  "message.delete": "Message supprimé",
  "client.create": "Client créé",
  "client.update": "Client modifié",
  "client.delete": "Client supprimé",
  "testimonial.create": "Témoignage créé",
  "testimonial.update": "Témoignage modifié",
  "testimonial.delete": "Témoignage supprimé",
  "faq.create": "Question créée",
  "faq.update": "Question modifiée",
  "faq.delete": "Question supprimée",
  "post.create": "Article créé",
  "post.update": "Article modifié",
  "post.publish": "Article publié",
  "post.delete": "Article supprimé",
  "media.upload": "Média importé",
  "media.external": "Média externe ajouté",
  "media.update": "Média modifié",
  "media.delete": "Média supprimé",
  "settings.update": "Paramètres modifiés",
  "settings.seo": "SEO modifié",
  "settings.business": "Fiche Google modifiée",
  "settings.pricing": "Tarifs modifiés",
  "settings.ads": "Google Ads modifié",
  "media.alts": "Textes alternatifs modifiés",
};

export function activityLabel(action: string) {
  return ACTIONS[action] ?? action;
}

export const RESOURCE_LABELS: Record<string, string> = {
  auth: "Authentification",
  user: "Utilisateur",
  project: "Projets",
  category: "Catégories",
  service: "Services",
  quote: "Devis",
  message: "Messages",
  client: "Clients",
  testimonial: "Témoignages",
  faq: "FAQ",
  post: "Blog",
  media: "Médias",
  settings: "Paramètres",
};

export const TIMELINE_LABELS: Record<string, string> = fr.timelines;
export const CONTACT_LABELS: Record<string, string> = fr.contactMethods;
