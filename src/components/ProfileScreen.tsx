import React, { useState } from 'react';
import { Globe2, LogOut, MapPin, Save, Shield } from 'lucide-react';
import { getLocationName } from '../data/apLocations';
import { UI_COPY } from '../data/i18n';
import {
  Language,
  LocationSelection,
  UserProfile,
  UserRole
} from '../types/civic';
import { ChainedLocationPicker } from './ChainedLocationPicker';
import { Avatar, Badge, Button, Card } from './ui';

interface ProfileScreenProps {
  language: Language;
  user: UserProfile;
  onChangeLanguage: (lang: Language) => void;
  onChangeRole: (role: UserRole) => void;
  onUpdateLocation: (location: LocationSelection) => void;
  onDistrictHighlight: (districtId: string) => void;
  onLogout: () => void;
  onToast: (msg: string) => void;
}

export const ProfileScreen: React.FC<ProfileScreenProps> = ({
  language,
  user,
  onChangeLanguage,
  onChangeRole,
  onUpdateLocation,
  onDistrictHighlight,
  onLogout,
  onToast
}) => {
  const t = UI_COPY[language];
  const [editingLocation, setEditingLocation] = useState(false);
  const [draftLocation, setDraftLocation] = useState<LocationSelection>(
    user.location
  );

  const handleSaveLocation = () => {
    onUpdateLocation(draftLocation);
    setEditingLocation(false);
    onToast(
      language === 'te'
        ? 'ప్రొఫైల్ చిరునామా నవీకరించబడింది'
        : 'Profile location updated successfully'
    );
  };

  return (
    <div className="space-y-5">
      <Card className="p-5 sm:p-6">
        <div className="flex flex-wrap items-center gap-4">
          <Avatar
            name={user.name}
            size={14}
            initialColor="secondary"
            indicator={
              <span className="absolute right-0 bottom-0 size-3.5 rounded-full border-2 border-dark-800 bg-success" />
            }
          />
          <div>
            <h2 className="text-xl font-bold text-white">{user.name}</h2>
            <p className="text-xs text-dark-200">
              {user.phone} {user.email ? `· ${user.email}` : ''}
            </p>
            <div className="mt-2 flex flex-wrap gap-2">
              <Badge color="secondary" variant="soft">
                {user.userType === 'rural' ? t.rural : t.urban}
              </Badge>
              <Badge color="info" variant="outlined">
                {user.role === 'officer' ? t.officer : t.citizen}
              </Badge>
            </div>
          </div>
        </div>

        <div className="mt-5 grid grid-cols-1 gap-3 sm:grid-cols-2">
          <div className="flex items-start gap-3 rounded-xl border border-dark-450/60 bg-dark-800/55 p-3">
            <MapPin className="mt-0.5 size-4 text-info-lighter" />
            <div>
              <div className="text-xs text-dark-300">{t.district}</div>
              <div className="text-sm font-semibold text-white">
                {getLocationName(user.location.districtId, language)}
              </div>
            </div>
          </div>

          {user.location.locationType === 'rural' ? (
            <>
              <div className="flex items-start gap-3 rounded-xl border border-dark-450/60 bg-dark-800/55 p-3">
                <MapPin className="mt-0.5 size-4 text-info-lighter" />
                <div>
                  <div className="text-xs text-dark-300">{t.mandal}</div>
                  <div className="text-sm font-semibold text-white">
                    {getLocationName(user.location.mandalId, language)}
                  </div>
                </div>
              </div>
              <div className="flex items-start gap-3 rounded-xl border border-dark-450/60 bg-dark-800/55 p-3">
                <MapPin className="mt-0.5 size-4 text-info-lighter" />
                <div>
                  <div className="text-xs text-dark-300">{t.village}</div>
                  <div className="text-sm font-semibold text-white">
                    {getLocationName(user.location.villageId, language)}
                  </div>
                </div>
              </div>
            </>
          ) : (
            <>
              <div className="flex items-start gap-3 rounded-xl border border-dark-450/60 bg-dark-800/55 p-3">
                <MapPin className="mt-0.5 size-4 text-info-lighter" />
                <div>
                  <div className="text-xs text-dark-300">{t.city}</div>
                  <div className="text-sm font-semibold text-white">
                    {getLocationName(user.location.cityId, language)}
                  </div>
                </div>
              </div>
              <div className="flex items-start gap-3 rounded-xl border border-dark-450/60 bg-dark-800/55 p-3">
                <MapPin className="mt-0.5 size-4 text-info-lighter" />
                <div>
                  <div className="text-xs text-dark-300">{t.area}</div>
                  <div className="text-sm font-semibold text-white">
                    {getLocationName(user.location.areaId, language)}
                  </div>
                </div>
              </div>
            </>
          )}

          <div className="flex items-start gap-3 rounded-xl border border-dark-450/60 bg-dark-800/55 p-3">
            <MapPin className="mt-0.5 size-4 text-info-lighter" />
            <div>
              <div className="text-xs text-dark-300">{t.pincode}</div>
              <div className="text-sm font-semibold text-white">
                {user.location.pincode || '—'}
              </div>
            </div>
          </div>
        </div>

        <div className="mt-4">
          <Button
            color="neutral"
            variant="outlined"
            onClick={() => setEditingLocation((prev) => !prev)}
          >
            {editingLocation
              ? language === 'te'
                ? 'రద్దు చేయండి'
                : 'Cancel Edit'
              : language === 'te'
                ? 'గ్రామీణ/పట్టణ చిరునామా మార్చండి'
                : 'Switch Rural / Urban Location'}
          </Button>
        </div>

        {editingLocation && (
          <div className="mt-4 space-y-4 rounded-xl border border-dark-450/60 bg-dark-800/55 p-4">
            <ChainedLocationPicker
              language={language}
              value={draftLocation}
              onChange={setDraftLocation}
              onDistrictHighlight={onDistrictHighlight}
            />
            <Button color="primary" isGlow onClick={handleSaveLocation}>
              <Save className="size-4" />
              <span>{language === 'te' ? 'భద్రపరచండి' : 'Save Location'}</span>
            </Button>
          </div>
        )}
      </Card>

      <Card className="space-y-5 p-5 sm:p-6">
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
          <div>
            <div className="mb-2 flex items-center gap-1.5 text-xs font-semibold text-dark-100">
              <Globe2 className="size-4 text-info-lighter" /> {t.language}
            </div>
            <div className="inline-flex gap-1.5 rounded-xl border border-dark-450/70 bg-dark-800/75 p-1">
              <Button
                variant={language === 'en' ? 'filled' : 'flat'}
                color={language === 'en' ? 'primary' : 'neutral'}
                className="px-3.5 py-1.5 text-xs"
                onClick={() => onChangeLanguage('en')}
              >
                English
              </Button>
              <Button
                variant={language === 'te' ? 'filled' : 'flat'}
                color={language === 'te' ? 'primary' : 'neutral'}
                className="px-3.5 py-1.5 text-xs"
                onClick={() => onChangeLanguage('te')}
              >
                తెలుగు (Telugu)
              </Button>
            </div>
          </div>

          <div>
            <div className="mb-2 flex items-center gap-1.5 text-xs font-semibold text-dark-100">
              <Shield className="size-4 text-secondary-lighter" /> {t.roleMode}
            </div>
            <div className="inline-flex gap-1.5 rounded-xl border border-dark-450/70 bg-dark-800/75 p-1">
              <Button
                variant={user.role === 'citizen' ? 'filled' : 'flat'}
                color={user.role === 'citizen' ? 'secondary' : 'neutral'}
                className="px-3.5 py-1.5 text-xs"
                onClick={() => onChangeRole('citizen')}
              >
                {t.citizen}
              </Button>
              <Button
                variant={user.role === 'officer' ? 'filled' : 'flat'}
                color={user.role === 'officer' ? 'secondary' : 'neutral'}
                className="px-3.5 py-1.5 text-xs"
                onClick={() => onChangeRole('officer')}
              >
                {t.officer}
              </Button>
            </div>
          </div>
        </div>

        <div>
          <Button color="error" variant="soft" onClick={onLogout}>
            <LogOut className="size-4" />
            <span>{t.logout}</span>
          </Button>
        </div>
      </Card>
    </div>
  );
};
