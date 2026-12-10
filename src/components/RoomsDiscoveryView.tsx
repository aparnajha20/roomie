import React, { useState } from 'react';
import {
  MapPin,
  Plus,
  Bookmark,
  ShieldCheck,
  Search,
  BedDouble,
  Bath,
  Calendar,
  MessageSquare,
  Flag,
  Map,
  CheckCircle2,
  Home,
  Upload,
  Trash2,
} from 'lucide-react';
import { PropertyListing, UserProfile } from '../types/roomie';
import { SUPPORTED_CITIES } from '../data/demoData';
import { LightDismissDialog } from './LightDismissDialog';
import { readMultipleImageFiles } from '../lib/imageUpload';

interface RoomsDiscoveryViewProps {
  currentUser: UserProfile;
  properties: PropertyListing[];
  savedPropertyIds: string[];
  onToggleSaveProperty: (propId: string) => void;
  onCreateProperty: (newProp: Omit<PropertyListing, 'id' | 'createdAt'>) => void;
  onContactHost: (hostUserId: string, propertyTitle: string) => void;
  onOpenReportModal: (targetId: string, targetName: string, type: 'profile' | 'property') => void;
}

const ALL_AMENITIES = [
  'Wi-Fi',
  'AC',
  'Washing machine',
  'Balcony',
  'Gym',
  'Parking',
  'Kitchen',
  'Security',
  'Power backup',
];

const PRESET_FLAT_PHOTOS = [
  'https://images.unsplash.com/photo-1522708323590-d24dbb6b0267?auto=format&fit=crop&w=1000&q=80',
  'https://images.unsplash.com/photo-1502672260266-1c1ef2d93688?auto=format&fit=crop&w=1000&q=80',
  'https://images.unsplash.com/photo-1493809842364-78817add7ffb?auto=format&fit=crop&w=1000&q=80',
  'https://images.unsplash.com/photo-1560448204-e02f11c3d0e2?auto=format&fit=crop&w=1000&q=80',
];

export const RoomsDiscoveryView: React.FC<RoomsDiscoveryViewProps> = ({
  currentUser,
  properties,
  savedPropertyIds,
  onToggleSaveProperty,
  onCreateProperty,
  onContactHost,
  onOpenReportModal,
}) => {
  const [cityFilter, setCityFilter] = useState('All');
  const [localitySearch, setLocalitySearch] = useState('');
  const [maxRent, setMaxRent] = useState(35000);
  const [furnishingFilter, setFurnishingFilter] = useState('All');
  const [genderFilter, setGenderFilter] = useState('All');
  const [verifiedOnly, setVerifiedOnly] = useState(false);
  const [showMapPanel, setShowMapPanel] = useState(false);
  const [showCreateModal, setShowCreateModal] = useState(false);
  const [selectedProperty, setSelectedProperty] = useState<PropertyListing | null>(null);

  // Create listing form state
  const [title, setTitle] = useState('');
  const [city, setCity] = useState(currentUser.currentCity || 'Bangalore');
  const [locality, setLocality] = useState('');
  const [monthlyRent, setMonthlyRent] = useState(16000);
  const [securityDeposit, setSecurityDeposit] = useState(32000);
  const [bedrooms, setBedrooms] = useState(2);
  const [bathrooms, setBathrooms] = useState(2);
  const [roomType, setRoomType] = useState<'Private Room' | 'Shared Room' | 'Entire Shared Flat'>('Entire Shared Flat');
  const [posterRole, setPosterRole] = useState<'owner' | 'flatmate'>('owner');
  const [furnishing, setFurnishing] = useState<'Fully Furnished' | 'Semi-Furnished' | 'Unfurnished'>('Fully Furnished');
  const [selectedAmenities, setSelectedAmenities] = useState<string[]>(['Wi-Fi', 'AC', 'Washing machine', 'Kitchen']);
  const [availableFrom, setAvailableFrom] = useState('2026-12-01');
  const [genderPreference, setGenderPreference] = useState<'Female Only' | 'Male Only' | 'Any Gender'>('Any Gender');
  const [currentOccupants, setCurrentOccupants] = useState(1);
  const [roommateRequirements, setRoommateRequirements] = useState('');
  const [houseRulesText, setHouseRulesText] = useState('No smoking indoors, Overnight guests with prior notice');
  const [photoUrl, setPhotoUrl] = useState(
    'https://images.unsplash.com/photo-1522708323590-d24dbb6b0267?auto=format&fit=crop&w=1000&q=80'
  );
  const [uploadedFlatPhotos, setUploadedFlatPhotos] = useState<string[]>([
    'https://images.unsplash.com/photo-1522708323590-d24dbb6b0267?auto=format&fit=crop&w=1000&q=80',
  ]);

  const handleUploadApartmentFiles = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const newImages = await readMultipleImageFiles(e.target.files);
    if (newImages.length > 0) {
      setUploadedFlatPhotos((prev) => [...newImages, ...prev]);
    }
    e.target.value = '';
  };

  const visibleProperties = properties.filter((p) => {
    if (p.status !== 'available') return false;
    if (cityFilter !== 'All' && p.city !== cityFilter) return false;
    if (
      localitySearch.trim() &&
      !p.locality.toLowerCase().includes(localitySearch.toLowerCase()) &&
      !p.title.toLowerCase().includes(localitySearch.toLowerCase())
    ) {
      return false;
    }
    if (p.monthlyRent > maxRent) return false;
    if (furnishingFilter !== 'All' && p.furnishing !== furnishingFilter) return false;
    if (genderFilter !== 'All' && p.genderPreference !== genderFilter) return false;
    if (verifiedOnly && !p.isVerified) return false;
    return true;
  });

  const handleSubmitNewListing = (e: React.FormEvent) => {
    e.preventDefault();
    onCreateProperty({
      hostUserId: currentUser.id,
      hostName: `${currentUser.fullName} (${posterRole === 'owner' ? 'Flat Owner' : 'Current Flatmate'})`,
      hostAvatar: currentUser.photos[0],
      hostVerified: currentUser.emailVerified && currentUser.phoneVerified,
      title: title.trim() || `Sunny ${bedrooms}BHK (${roomType}) in ${locality || city}`,
      city,
      locality: locality.trim() || 'Central Locality',
      monthlyRent: Number(monthlyRent),
      securityDeposit: Number(securityDeposit),
      bedrooms: Number(bedrooms),
      bathrooms: Number(bathrooms),
      roomType,
      furnishing,
      amenities: selectedAmenities,
      photos: uploadedFlatPhotos.length > 0 ? uploadedFlatPhotos : [photoUrl],
      availableFrom,
      genderPreference,
      currentOccupants: posterRole === 'owner' ? 0 : Number(currentOccupants),
      roommateRequirements:
        roommateRequirements.trim() ||
        'Looking for verified tenants/roommates who maintain the apartment cleanly and pay rent on time.',
      houseRules: houseRulesText
        .split(',')
        .map((s) => s.trim())
        .filter(Boolean),
      isVerified: currentUser.emailVerified && currentUser.phoneVerified,
      isDemoSample: false,
      coordinates: { lat: 12.9716, lng: 77.5946 },
      status: 'available',
    });
    setShowCreateModal(false);
    setTitle('');
    setLocality('');
    setRoommateRequirements('');
  };

  const myListedProperties = properties.filter((p) => p.hostUserId === currentUser.id && !p.isDemoSample);

  return (
    <div className="space-y-6">
      {/* Prominent Banner: Want to Rent Out Your Flat / Apartment? */}
      <div className="rounded-3xl border border-lavender-200 bg-gradient-to-r from-lavender-600 via-lavender-700 to-charcoal-900 p-6 text-white shadow-card flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div className="space-y-1">
          <span className="inline-block rounded-full bg-white/15 px-3 py-0.5 text-[11px] font-bold uppercase tracking-wider text-lavender-100">
            For Flat Owners, Landlords & Existing Tenants
          </span>
          <h2 className="text-xl sm:text-2xl font-extrabold">
            Want to rent out your flat, apartment, or spare room?
          </h2>
          <p className="text-xs sm:text-sm text-cream-200">
            Post your 1BHK/2BHK/3BHK flat or private room for free with zero brokerage and receive direct inquiries in
            Messages.
          </p>
        </div>
        <button
          type="button"
          onClick={() => setShowCreateModal(true)}
          className="shrink-0 inline-flex items-center gap-2 rounded-2xl bg-white px-6 py-3.5 text-xs font-extrabold text-charcoal-900 shadow-lg hover:bg-cream-100 transition"
        >
          <Plus className="h-4 w-4 text-lavender-600" />
          Rent Out Your Flat / Room Now
        </button>
      </div>

      {/* My Listed Flats Section (appears when user posts a flat) */}
      {myListedProperties.length > 0 && (
        <div className="rounded-3xl border border-emerald-200 bg-emerald-50/60 p-5 space-y-3">
          <div className="flex items-center justify-between">
            <h3 className="text-sm font-extrabold text-emerald-950 flex items-center gap-2">
              <CheckCircle2 className="h-4 w-4 text-emerald-600" />
              Your Published Flat / Room Listings ({myListedProperties.length})
            </h3>
            <span className="text-xs font-bold text-emerald-700">Live on Roomie</span>
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            {myListedProperties.map((mp) => (
              <div
                key={mp.id}
                className="rounded-2xl bg-white border border-emerald-200 p-3.5 flex items-center justify-between gap-3 text-xs"
              >
                <div className="flex items-center gap-3">
                  <img src={mp.photos[0]} alt={mp.title} className="h-12 w-12 rounded-xl object-cover" />
                  <div>
                    <p className="font-extrabold text-charcoal-900">{mp.title}</p>
                    <p className="text-[11px] text-charcoal-600">
                      {mp.locality}, {mp.city} • ₹{mp.monthlyRent.toLocaleString('en-IN')}/mo • {mp.roomType}
                    </p>
                  </div>
                </div>
                <span className="rounded-full bg-emerald-100 px-2.5 py-1 text-[10px] font-extrabold text-emerald-800">
                  Active
                </span>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Header & Search Controls */}
      <div className="rounded-3xl border border-cream-200 bg-white p-6 shadow-soft space-y-5">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div>
            <h1 className="text-2xl font-extrabold text-charcoal-900">Find a Room & Shared Apartments</h1>
            <p className="text-xs text-charcoal-600 mt-0.5">
              Zero-brokerage rooms listed by roommates. Sample listings are clearly badged as Demo Sample Data.
            </p>
          </div>

          <div className="flex items-center gap-2.5">
            <button
              type="button"
              onClick={() => setShowMapPanel((m) => !m)}
              className={`inline-flex items-center gap-1.5 rounded-2xl border px-4 py-2.5 text-xs font-bold transition ${
                showMapPanel
                  ? 'border-lavender-600 bg-lavender-50 text-lavender-700'
                  : 'border-cream-300 bg-white text-charcoal-800 hover:bg-cream-100'
              }`}
            >
              <Map className="h-4 w-4" />
              {showMapPanel ? 'Hide Map View' : 'Interactive Map'}
            </button>

            <button
              type="button"
              onClick={() => setShowCreateModal(true)}
              className="inline-flex items-center gap-1.5 rounded-2xl bg-lavender-600 px-5 py-2.5 text-xs font-bold text-white shadow-sm hover:bg-lavender-700 transition"
            >
              <Plus className="h-4 w-4" />
              List Your Room
            </button>
          </div>
        </div>

        {/* Filter Bar */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-6 gap-3 pt-2 border-t border-cream-200">
          <div className="relative lg:col-span-2">
            <Search className="h-4 w-4 text-charcoal-500 absolute left-3.5 top-3" />
            <input
              type="search"
              value={localitySearch}
              onChange={(e) => setLocalitySearch(e.target.value)}
              placeholder="Search locality (e.g., Indiranagar, DLF, Koregaon)..."
              className="w-full rounded-xl border border-cream-300 bg-cream-50 pl-9 pr-3 py-2 text-xs font-medium"
            />
          </div>

          <select
            aria-label="Filter rooms by city"
            value={cityFilter}
            onChange={(e) => setCityFilter(e.target.value)}
            className="rounded-xl border border-cream-300 bg-cream-50 px-3 py-2 text-xs font-bold text-charcoal-800"
          >
            <option value="All">All Cities</option>
            {SUPPORTED_CITIES.map((c) => (
              <option key={c} value={c}>
                {c}
              </option>
            ))}
          </select>

          <select
            aria-label="Filter rooms by furnishing"
            value={furnishingFilter}
            onChange={(e) => setFurnishingFilter(e.target.value)}
            className="rounded-xl border border-cream-300 bg-cream-50 px-3 py-2 text-xs font-bold text-charcoal-800"
          >
            <option value="All">Any Furnishing</option>
            <option value="Fully Furnished">Fully Furnished</option>
            <option value="Semi-Furnished">Semi-Furnished</option>
            <option value="Unfurnished">Unfurnished</option>
          </select>

          <select
            aria-label="Filter rooms by gender preference"
            value={genderFilter}
            onChange={(e) => setGenderFilter(e.target.value)}
            className="rounded-xl border border-cream-300 bg-cream-50 px-3 py-2 text-xs font-bold text-charcoal-800"
          >
            <option value="All">Any Gender Pref</option>
            <option value="Any Gender">Co-ed / Any Gender</option>
            <option value="Female Only">Female Only</option>
            <option value="Male Only">Male Only</option>
          </select>

          <div className="flex flex-col justify-center px-2">
            <div className="flex justify-between text-[11px] font-bold">
              <span>Max Rent</span>
              <span className="text-lavender-700">₹{maxRent.toLocaleString('en-IN')}</span>
            </div>
            <input
              type="range"
              min={8000}
              max={35000}
              step={1000}
              value={maxRent}
              onChange={(e) => setMaxRent(Number(e.target.value))}
              className="w-full accent-lavender-600"
            />
          </div>
        </div>
      </div>

      {/* Optional Interactive Map Panel */}
      {showMapPanel && (
        <div className="rounded-3xl border border-lavender-200 bg-lavender-50/60 p-5 space-y-3">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
            <div>
              <h3 className="text-sm font-extrabold text-charcoal-900 flex items-center gap-1.5">
                <MapPin className="h-4 w-4 text-lavender-600" />
                Locality Pin Explorer (Privacy-Safe Approximate Coordinates)
              </h3>
              <p className="text-xs text-charcoal-600">
                Exact building numbers are never shown publicly. Add `VITE_GOOGLE_MAPS_API_KEY` in `.env` for live Street
                View tiles.
              </p>
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-4 gap-3">
            {visibleProperties.map((p) => (
              <button
                key={p.id}
                type="button"
                onClick={() => setSelectedProperty(p)}
                className="rounded-2xl border border-cream-200 bg-white p-3 text-left hover:border-lavender-500 transition shadow-sm"
              >
                <div className="flex items-center justify-between text-xs font-bold text-lavender-700">
                  <span>{p.city}</span>
                  <span>₹{p.monthlyRent.toLocaleString('en-IN')}/mo</span>
                </div>
                <p className="text-xs font-bold text-charcoal-900 mt-1 truncate">{p.locality}</p>
                <p className="text-[11px] text-charcoal-500 mt-0.5">
                  Lat {p.coordinates.lat.toFixed(3)}°, Lng {p.coordinates.lng.toFixed(3)}°
                </p>
              </button>
            ))}
          </div>
        </div>
      )}

      {/* Property Cards Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        {visibleProperties.map((prop) => {
          const isSaved = savedPropertyIds.includes(prop.id);
          return (
            <div
              key={prop.id}
              className="rounded-3xl border border-cream-200 bg-white overflow-hidden shadow-soft hover:shadow-card transition flex flex-col justify-between"
            >
              <div>
                <div className="relative h-64">
                  <img
                    src={prop.photos[0]}
                    alt={prop.title}
                    loading="lazy"
                    className="h-full w-full object-cover"
                  />
                  <div className="absolute top-3 left-3 flex flex-wrap gap-2">
                    <span className="rounded-full bg-lavender-600 px-3 py-1 text-xs font-bold text-white shadow">
                      Verified Flat Listing
                    </span>
                    {prop.isVerified && (
                      <span className="inline-flex items-center gap-1 rounded-full bg-emerald-500/95 px-3 py-1 text-xs font-bold text-white shadow">
                        <ShieldCheck className="h-3.5 w-3.5" />
                        Verified Host
                      </span>
                    )}
                  </div>

                  <button
                    type="button"
                    onClick={() => onToggleSaveProperty(prop.id)}
                    aria-label="Save property"
                    className={`absolute top-3 right-3 rounded-full p-2.5 shadow backdrop-blur-md transition ${
                      isSaved ? 'bg-lavender-600 text-white' : 'bg-white/90 text-charcoal-800 hover:bg-white'
                    }`}
                  >
                    <Bookmark className="h-4 w-4" />
                  </button>

                  <div className="absolute bottom-3 left-3 rounded-xl bg-charcoal-900/90 px-3.5 py-1.5 text-xs font-extrabold text-white backdrop-blur-sm">
                    ₹{prop.monthlyRent.toLocaleString('en-IN')}/mo • Deposit ₹
                    {prop.securityDeposit.toLocaleString('en-IN')}
                  </div>
                </div>

                <div className="p-6 space-y-4">
                  <div>
                    <div className="flex items-center justify-between text-xs font-bold text-lavender-700">
                      <span className="inline-flex items-center gap-1">
                        <MapPin className="h-3.5 w-3.5" />
                        {prop.locality}, {prop.city}
                      </span>
                      <span>{prop.genderPreference}</span>
                    </div>
                    <h2 className="mt-1 text-lg font-extrabold text-charcoal-900">{prop.title}</h2>
                  </div>

                  <div className="flex flex-wrap items-center gap-4 text-xs text-charcoal-600 font-semibold">
                    <span className="inline-flex items-center gap-1">
                      <BedDouble className="h-4 w-4 text-lavender-600" />
                      {prop.bedrooms} BHK ({prop.roomType})
                    </span>
                    <span className="inline-flex items-center gap-1">
                      <Bath className="h-4 w-4 text-lavender-600" />
                      {prop.bathrooms} Bath
                    </span>
                    <span className="inline-flex items-center gap-1">
                      <Home className="h-4 w-4 text-lavender-600" />
                      {prop.furnishing}
                    </span>
                    <span className="inline-flex items-center gap-1">
                      <Calendar className="h-4 w-4 text-coral-500" />
                      From {prop.availableFrom}
                    </span>
                  </div>

                  <p className="text-xs text-charcoal-700 leading-relaxed">{prop.roommateRequirements}</p>

                  <div className="flex flex-wrap gap-1.5">
                    {prop.amenities.map((am) => (
                      <span
                        key={am}
                        className="rounded-full bg-cream-100 px-2.5 py-1 text-[11px] font-semibold text-charcoal-700"
                      >
                        {am}
                      </span>
                    ))}
                  </div>
                </div>
              </div>

              <div className="px-6 pb-6 pt-3 border-t border-cream-200 flex items-center justify-between gap-3">
                <div className="flex items-center gap-2.5">
                  <img
                    src={prop.hostAvatar}
                    alt={prop.hostName}
                    loading="lazy"
                    className="h-9 w-9 rounded-full object-cover"
                  />
                  <div>
                    <p className="text-xs font-bold text-charcoal-900">{prop.hostName}</p>
                    <p className="text-[11px] text-charcoal-500">{prop.currentOccupants} current occupant(s)</p>
                  </div>
                </div>

                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    onClick={() => setSelectedProperty(prop)}
                    className="rounded-xl border border-cream-300 bg-white px-3.5 py-2 text-xs font-bold text-charcoal-800 hover:bg-cream-100"
                  >
                    House Rules
                  </button>
                  <button
                    type="button"
                    onClick={() => onContactHost(prop.hostUserId, prop.title)}
                    className="inline-flex items-center gap-1.5 rounded-xl bg-charcoal-900 px-4 py-2 text-xs font-bold text-white hover:bg-lavender-600 transition"
                  >
                    <MessageSquare className="h-3.5 w-3.5" />
                    Contact Host
                  </button>
                </div>
              </div>
            </div>
          );
        })}
      </div>

      {/* Property Details & House Rules Modal */}
      {selectedProperty && (
        <LightDismissDialog
          open={Boolean(selectedProperty)}
          onClose={() => setSelectedProperty(null)}
          title={selectedProperty.title}
          subtitle={`${selectedProperty.locality}, ${selectedProperty.city} • Listed by ${selectedProperty.hostName}`}
        >
          <div className="space-y-4">
            <img
              src={selectedProperty.photos[0]}
              alt={selectedProperty.title}
              {...({ fetchpriority: 'low' } as any)}
              className="h-64 w-full object-cover rounded-2xl"
            />
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5 text-xs">
              <div className="rounded-xl bg-cream-100 p-3">
                <span className="text-charcoal-500 block">Monthly Rent</span>
                <span className="font-extrabold text-sm">₹{selectedProperty.monthlyRent.toLocaleString('en-IN')}</span>
              </div>
              <div className="rounded-xl bg-cream-100 p-3">
                <span className="text-charcoal-500 block">Security Deposit</span>
                <span className="font-extrabold text-sm">
                  ₹{selectedProperty.securityDeposit.toLocaleString('en-IN')}
                </span>
              </div>
              <div className="rounded-xl bg-cream-100 p-3">
                <span className="text-charcoal-500 block">Available From</span>
                <span className="font-extrabold text-sm">{selectedProperty.availableFrom}</span>
              </div>
              <div className="rounded-xl bg-cream-100 p-3">
                <span className="text-charcoal-500 block">Gender Pref</span>
                <span className="font-extrabold text-sm">{selectedProperty.genderPreference}</span>
              </div>
            </div>

            <div className="rounded-2xl border border-cream-200 p-4 space-y-2">
              <h4 className="text-xs font-extrabold uppercase tracking-wider text-lavender-600">
                House Rules & Expectations
              </h4>
              <ul className="space-y-1.5 text-xs text-charcoal-700">
                {selectedProperty.houseRules.map((rule) => (
                  <li key={rule} className="flex items-center gap-2">
                    <CheckCircle2 className="h-4 w-4 text-emerald-600 shrink-0" />
                    <span>{rule}</span>
                  </li>
                ))}
              </ul>
            </div>

            <div className="flex items-center justify-between pt-2">
              <button
                type="button"
                onClick={() => {
                  const p = selectedProperty;
                  setSelectedProperty(null);
                  onOpenReportModal(p.id, p.title, 'property');
                }}
                className="inline-flex items-center gap-1.5 text-xs font-bold text-coral-600 hover:underline"
              >
                <Flag className="h-3.5 w-3.5" />
                Report Suspicious Listing
              </button>

              <button
                type="button"
                onClick={() => {
                  const p = selectedProperty;
                  setSelectedProperty(null);
                  onContactHost(p.hostUserId, p.title);
                }}
                className="rounded-full bg-lavender-600 px-6 py-2.5 text-xs font-bold text-white hover:bg-lavender-700"
              >
                Message Host on Roomie
              </button>
            </div>
          </div>
        </LightDismissDialog>
      )}

      {/* Create New Room / Flat Listing Modal */}
      <LightDismissDialog
        open={showCreateModal}
        onClose={() => setShowCreateModal(false)}
        title="Rent Out Your Flat, Apartment, or Room"
        subtitle="Post your entire flat (as an Owner) or a room in your shared apartment (as a Flatmate) — 0% brokerage."
      >
        <form onSubmit={handleSubmitNewListing} className="space-y-4 text-xs">
          {/* Who is listing? */}
          <div>
            <label className="font-bold block mb-1.5">Who are you listing as?</label>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
              <button
                type="button"
                onClick={() => {
                  setPosterRole('owner');
                  setRoomType('Entire Shared Flat');
                }}
                className={`rounded-2xl border-2 p-3 text-left transition ${
                  posterRole === 'owner'
                    ? 'border-lavender-600 bg-lavender-50 text-lavender-900 font-bold'
                    : 'border-cream-200 bg-cream-50/50 text-charcoal-700'
                }`}
              >
                <span className="block text-xs font-extrabold">🏠 Flat Owner / Landlord</span>
                <span className="text-[11px] text-charcoal-600">
                  Renting out an entire 1BHK / 2BHK / 3BHK flat or apartment
                </span>
              </button>
              <button
                type="button"
                onClick={() => {
                  setPosterRole('flatmate');
                  setRoomType('Private Room');
                }}
                className={`rounded-2xl border-2 p-3 text-left transition ${
                  posterRole === 'flatmate'
                    ? 'border-lavender-600 bg-lavender-50 text-lavender-900 font-bold'
                    : 'border-cream-200 bg-cream-50/50 text-charcoal-700'
                }`}
              >
                <span className="block text-xs font-extrabold">🤝 Current Flatmate / Tenant</span>
                <span className="text-[11px] text-charcoal-600">
                  Already living here & looking for a roommate for a vacant bedroom
                </span>
              </button>
            </div>
          </div>

          <div>
            <label className="font-bold block mb-1">Flat / Apartment Title</label>
            <input
              type="text"
              required
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              placeholder="e.g., Sunlit 2BHK Apartment / Private Bedroom near Indiranagar Metro"
              className="w-full rounded-xl border border-cream-300 px-3.5 py-2.5"
            />
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div>
              <label className="font-bold block mb-1">City</label>
              <select
                value={city}
                onChange={(e) => setCity(e.target.value)}
                className="w-full rounded-xl border border-cream-300 px-3 py-2.5"
              >
                {SUPPORTED_CITIES.map((c) => (
                  <option key={c} value={c}>
                    {c}
                  </option>
                ))}
              </select>
            </div>
            <div>
              <label className="font-bold block mb-1">Locality / Neighborhood</label>
              <input
                type="text"
                required
                value={locality}
                onChange={(e) => setLocality(e.target.value)}
                placeholder="e.g., Koramangala 4th Block"
                className="w-full rounded-xl border border-cream-300 px-3.5 py-2.5"
              />
            </div>
          </div>

          <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
            <div>
              <label className="font-bold block mb-1">Monthly Rent (₹)</label>
              <input
                type="number"
                required
                min={2000}
                value={monthlyRent}
                onChange={(e) => setMonthlyRent(Number(e.target.value))}
                className="w-full rounded-xl border border-cream-300 px-3 py-2"
              />
            </div>
            <div>
              <label className="font-bold block mb-1">Deposit (₹)</label>
              <input
                type="number"
                required
                min={0}
                value={securityDeposit}
                onChange={(e) => setSecurityDeposit(Number(e.target.value))}
                className="w-full rounded-xl border border-cream-300 px-3 py-2"
              />
            </div>
            <div>
              <label className="font-bold block mb-1">Bedrooms (BHK)</label>
              <input
                type="number"
                min={1}
                max={6}
                value={bedrooms}
                onChange={(e) => setBedrooms(Number(e.target.value))}
                className="w-full rounded-xl border border-cream-300 px-3 py-2"
              />
            </div>
            <div>
              <label className="font-bold block mb-1">Bathrooms</label>
              <input
                type="number"
                min={1}
                max={6}
                value={bathrooms}
                onChange={(e) => setBathrooms(Number(e.target.value))}
                className="w-full rounded-xl border border-cream-300 px-3 py-2"
              />
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
            <div>
              <label className="font-bold block mb-1">Room Type</label>
              <select
                value={roomType}
                onChange={(e) => setRoomType(e.target.value as any)}
                className="w-full rounded-xl border border-cream-300 px-3 py-2"
              >
                <option value="Private Room">Private Room</option>
                <option value="Shared Room">Shared Room</option>
                <option value="Entire Shared Flat">Entire Shared Flat</option>
              </select>
            </div>
            <div>
              <label className="font-bold block mb-1">Furnishing Status</label>
              <select
                value={furnishing}
                onChange={(e) => setFurnishing(e.target.value as any)}
                className="w-full rounded-xl border border-cream-300 px-3 py-2"
              >
                <option value="Fully Furnished">Fully Furnished</option>
                <option value="Semi-Furnished">Semi-Furnished</option>
                <option value="Unfurnished">Unfurnished</option>
              </select>
            </div>
            <div>
              <label className="font-bold block mb-1">Available From</label>
              <input
                type="date"
                value={availableFrom}
                onChange={(e) => setAvailableFrom(e.target.value)}
                className="w-full rounded-xl border border-cream-300 px-3 py-2"
              />
            </div>
          </div>

          <div>
            <label className="font-bold block mb-1.5">Amenities Included</label>
            <div className="flex flex-wrap gap-2">
              {ALL_AMENITIES.map((am) => {
                const active = selectedAmenities.includes(am);
                return (
                  <button
                    key={am}
                    type="button"
                    onClick={() =>
                      setSelectedAmenities((prev) =>
                        prev.includes(am) ? prev.filter((x) => x !== am) : [...prev, am]
                      )
                    }
                    className={`rounded-xl px-3 py-1.5 font-bold border ${
                      active
                        ? 'bg-lavender-600 text-white border-lavender-600'
                        : 'bg-cream-50 text-charcoal-700 border-cream-300'
                    }`}
                  >
                    {am}
                  </button>
                );
              })}
            </div>
          </div>

          <div>
            <label className="font-bold block mb-1">Roommate Requirements</label>
            <textarea
              rows={2}
              required
              value={roommateRequirements}
              onChange={(e) => setRoommateRequirements(e.target.value)}
              placeholder="Describe the ideal flatmate routine, work hours, and vibe..."
              className="w-full rounded-xl border border-cream-300 p-3"
            />
          </div>

          <div>
            <label className="font-bold block mb-1">House Rules (comma-separated)</label>
            <input
              type="text"
              value={houseRulesText}
              onChange={(e) => setHouseRulesText(e.target.value)}
              className="w-full rounded-xl border border-cream-300 px-3.5 py-2"
            />
          </div>

          {/* Flat Photo Upload & Picker */}
          <div className="space-y-2.5">
            <label className="font-bold block">
              Apartment / Room Photographs ({uploadedFlatPhotos.length} selected)
            </label>

            {/* Upload Apartment Photos from Device */}
            <label className="flex w-full cursor-pointer items-center justify-center gap-2 rounded-2xl border-2 border-dashed border-lavender-300 bg-lavender-50/70 py-3 px-4 text-xs font-extrabold text-lavender-800 hover:bg-lavender-100/80 transition">
              <Upload className="h-4 w-4 text-lavender-600" />
              <span>Upload Your Own Apartment / Room Pictures from Device</span>
              <input
                type="file"
                accept="image/*"
                multiple
                onChange={handleUploadApartmentFiles}
                className="hidden"
              />
            </label>

            {/* Uploaded Photos Preview Strip */}
            {uploadedFlatPhotos.length > 0 && (
              <div className="flex flex-wrap gap-2">
                {uploadedFlatPhotos.map((img, idx) => (
                  <div
                    key={idx}
                    className="relative h-16 w-24 rounded-xl overflow-hidden border-2 border-lavender-500"
                  >
                    <img src={img} alt={`Apartment ${idx + 1}`} className="h-full w-full object-cover" />
                    {uploadedFlatPhotos.length > 1 && (
                      <button
                        type="button"
                        onClick={() =>
                          setUploadedFlatPhotos((prev) => prev.filter((_, i) => i !== idx))
                        }
                        className="absolute top-1 right-1 rounded-full bg-charcoal-900/80 p-1 text-white hover:bg-coral-600"
                      >
                        <Trash2 className="h-3 w-3" />
                      </button>
                    )}
                  </div>
                ))}
              </div>
            )}

            {/* Quick Preset or URL Option */}
            <div className="pt-1">
              <span className="text-[11px] text-charcoal-500 block mb-1">
                Or add a preset sample interior / paste image URL:
              </span>
              <div className="flex gap-2 mb-2">
                {PRESET_FLAT_PHOTOS.map((img) => (
                  <button
                    key={img}
                    type="button"
                    onClick={() => {
                      setPhotoUrl(img);
                      setUploadedFlatPhotos((prev) => (prev.includes(img) ? prev : [img, ...prev]));
                    }}
                    className="h-12 w-16 rounded-xl overflow-hidden border border-cream-300 hover:border-lavender-600 transition"
                  >
                    <img src={img} alt="Preset flat" className="h-full w-full object-cover" />
                  </button>
                ))}
              </div>
              <div className="flex gap-2">
                <input
                  type="url"
                  value={photoUrl}
                  onChange={(e) => setPhotoUrl(e.target.value)}
                  placeholder="https://images.unsplash.com/..."
                  className="flex-1 rounded-xl border border-cream-300 px-3.5 py-2"
                />
                <button
                  type="button"
                  onClick={() => {
                    if (!photoUrl.trim()) return;
                    setUploadedFlatPhotos((prev) => [photoUrl.trim(), ...prev]);
                  }}
                  className="rounded-xl bg-cream-200 px-3 py-2 font-bold text-charcoal-800"
                >
                  + Add URL
                </button>
              </div>
            </div>
          </div>

          <button
            type="submit"
            className="w-full rounded-2xl bg-lavender-600 py-3.5 text-sm font-bold text-white hover:bg-lavender-700 transition"
          >
            Publish My Flat / Room Listing
          </button>
        </form>
      </LightDismissDialog>
    </div>
  );
};
