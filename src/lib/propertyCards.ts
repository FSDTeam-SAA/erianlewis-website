import type { PropertyCardProps } from "@/components/shared/PropertyCard";
import { convertCurrencyAmount, DEFAULT_CURRENCY, formatNumberValue, normalizeCurrencyCode } from "@/lib/currency";
import type { ListingOwner } from "@/lib/publicProfiles";

type ListingType = "rent" | "buy";

/** A listing as returned by GET /rental-properties, mapped to a PropertyCard by normalizeProperty. */
export interface RentalPropertyApiItem {
  _id: string;
  listingType?: ListingType;
  basicInformation?: {
    propertyTitle?: string;
    details?: string;
    propertyType?: { _id?: string; name?: string } | string;
    monthlyRent?: number;
    preferredCurrency?: string;
  };
  address?: {
    streetNumber?: string;
    cityTown?: string;
    island?: { _id?: string; name?: string } | string | null;
  };
  location?: {
    address?: string;
    streetNumber?: string;
    cityTown?: string;
    island?: { _id?: string; name?: string } | string | null;
  };
  propertyDetails?: {
    bedrooms?: number;
    bathrooms?: number;
    squareFeet?: number;
    lotSizeSqFt?: number;
    parkingSpaces?: number;
  };
  rentalTerms?: {
    additional?: {
      petFriendly?: boolean;
    };
  };
  amenities?: {
    amenities?: string[];
    parkingType?: string;
  };
  photos?: Array<{
    url?: string;
  }>;
  owner?: ListingOwner | null;
}

const isVideoUrl = (url?: string) => Boolean(url && /\.(mp4|webm|ogg|mov)$/i.test(url));

const buildLocationLabel = (property: RentalPropertyApiItem) => {
  const source = property.address;
  const city = source?.cityTown;
  const island = typeof source?.island === "object" ? source?.island?.name : source?.island;
  const street = source?.streetNumber;
  return [street, city, island].filter(Boolean).join(", ") || property.location?.address || "Location not available";
};

export const normalizeProperty = (
  property: RentalPropertyApiItem,
  selectedCurrency: string,
  rates: Record<string, number>,
): PropertyCardProps => {
  const mediaUrl = property.photos?.[0]?.url || "/main-hero-banner.jpg";
  const originalPrice = property.basicInformation?.monthlyRent || 0;
  const originalCurrency = normalizeCurrencyCode(
    property.basicInformation?.preferredCurrency || DEFAULT_CURRENCY,
  );
  const convertedPrice = convertCurrencyAmount(
    originalPrice,
    originalCurrency,
    selectedCurrency,
    rates,
  );
  const displayPrice = convertedPrice ?? originalPrice;
  const currency =
    convertedPrice === null
      ? originalCurrency
      : normalizeCurrencyCode(selectedCurrency);
  const parking = property.amenities?.parkingType || "Parking not specified";
  const amenities = property.amenities?.amenities || [];
  const beds = property.propertyDetails?.bedrooms || 0;
  const baths = property.propertyDetails?.bathrooms || 0;
  const area = property.propertyDetails?.squareFeet || property.propertyDetails?.lotSizeSqFt || 0;

  return {
    id: property._id,
    image: mediaUrl,
    title: property.basicInformation?.propertyTitle || "Untitled property",
    location: buildLocationLabel(property),
    parking,
    rating: 5.0,
    reviewCount: 1,
    amenities,
    price: formatNumberValue(displayPrice),
    currency,
    isVideo: isVideoUrl(mediaUrl),
    beds,
    baths,
    areaSqft: area,
    listingType: property.listingType || "rent",
    rawPrice: displayPrice,
    basePrice: originalPrice,
    baseCurrency: originalCurrency,
    owner: property.owner && property.owner.role !== "LANDLORD"
      ? { name: property.owner.name, role: property.owner.role, badge: property.owner.badge || "" }
      : null,
  };
};
