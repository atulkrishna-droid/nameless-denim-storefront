import { ExternalLink, MapPin } from 'lucide-react';
import { provisionalBusinessDetails as details } from '../../data/businessContent';
import { useDocumentTitle } from '../../hooks/useDocumentTitle';
import { Container } from '../../components/ui/Container';
import { EditorialPageHeader } from '../../components/content/EditorialPageHeader';

function mapUrl(address: string) { return `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(address)}`; }
export function LocationsPage() {
  useDocumentTitle('Store locations');
  return <Container className="content-page locations-page"><EditorialPageHeader eyebrow="NAMeless / LOCATIONS" title="Find us." intro="The directory below reflects the currently retrieved public business information. Please reconfirm details before visiting."/><section className="locations-group"><p className="eyebrow">HEAD OFFICE</p><article className="location-card location-card--office"><MapPin/><h2>{details.headOffice.name}</h2><address>{details.headOffice.address}</address><p>Head office information; this is not listed as a retail store.</p><p>Opening hours are not available.</p><a className="underlined-link" href={mapUrl(details.headOffice.address)} target="_blank" rel="noreferrer">Directions <ExternalLink size={14}/></a></article></section><section className="locations-group"><p className="eyebrow">RETAIL OUTLET / COIMBATORE</p><article className="location-card"><MapPin/><h2>{details.retailOutlet.name}</h2><address>{details.retailOutlet.address}</address><a href={`tel:${details.phone.replaceAll(' ', '')}`}>{details.phone}</a><p>Opening hours have not been verified. Please reconfirm before visiting.</p><a className="underlined-link" href={mapUrl(details.retailOutlet.address)} target="_blank" rel="noreferrer">Directions <ExternalLink size={14}/></a></article></section><p className="provisional-note">Details are reproduced from public information and require owner reconfirmation. No additional locations are listed because a complete store directory was not verified.</p></Container>;
}
