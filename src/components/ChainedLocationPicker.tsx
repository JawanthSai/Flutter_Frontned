import React, { useMemo } from 'react';
import { MapPin } from 'lucide-react';
import { getChildLocations, getPincodesForLeaf } from '../data/apLocations';
import { UI_COPY } from '../data/i18n';
import { Language, LocationSelection, UserType } from '../types/civic';
import { Badge, Button, Input, Select } from './ui';

interface ChainedLocationPickerProps {
  language: Language;
  value: LocationSelection;
  onChange: (next: LocationSelection) => void;
  onDistrictHighlight?: (districtId: string) => void;
  allowTypeSwitch?: boolean;
}

export const ChainedLocationPicker: React.FC<ChainedLocationPickerProps> = ({
  language,
  value,
  onChange,
  onDistrictHighlight,
  allowTypeSwitch = true
}) => {
  const t = UI_COPY[language];

  const districts = useMemo(
    () => getChildLocations(value.stateId || 'state-ap', 'district'),
    [value.stateId]
  );

  const mandals = useMemo(
    () => (value.districtId ? getChildLocations(value.districtId, 'mandal') : []),
    [value.districtId]
  );

  const villages = useMemo(
    () => (value.mandalId ? getChildLocations(value.mandalId, 'village') : []),
    [value.mandalId]
  );

  const cities = useMemo(
    () => (value.districtId ? getChildLocations(value.districtId, 'city') : []),
    [value.districtId]
  );

  const areas = useMemo(
    () => (value.cityId ? getChildLocations(value.cityId, 'area') : []),
    [value.cityId]
  );

  const leafId = value.locationType === 'rural' ? value.villageId : value.areaId;
  const matchedPincodes = useMemo(() => getPincodesForLeaf(leafId), [leafId]);

  const handleTypeChange = (nextType: UserType) => {
    onChange({
      locationType: nextType,
      stateId: 'state-ap',
      districtId: value.districtId,
      mandalId: undefined,
      villageId: undefined,
      cityId: undefined,
      areaId: undefined,
      pincode: ''
    });
  };

  const handleDistrictChange = (districtId: string) => {
    onDistrictHighlight?.(districtId);
    onChange({
      locationType: value.locationType,
      stateId: 'state-ap',
      districtId,
      mandalId: undefined,
      villageId: undefined,
      cityId: undefined,
      areaId: undefined,
      pincode: ''
    });
  };

  const handleMandalChange = (mandalId: string) => {
    onChange({ ...value, mandalId, villageId: undefined, pincode: '' });
  };

  const handleVillageChange = (villageId: string) => {
    const pins = getPincodesForLeaf(villageId);
    onChange({ ...value, villageId, pincode: pins.length === 1 ? pins[0] : '' });
  };

  const handleCityChange = (cityId: string) => {
    onChange({ ...value, cityId, areaId: undefined, pincode: '' });
  };

  const handleAreaChange = (areaId: string) => {
    const pins = getPincodesForLeaf(areaId);
    onChange({ ...value, areaId, pincode: pins.length === 1 ? pins[0] : '' });
  };

  const isPincodeValid =
    value.pincode === '' || /^[1-9][0-9]{5}$/.test(value.pincode);

  return (
    <div className="space-y-4">
      {allowTypeSwitch && (
        <div>
          <span className="mb-1.5 block text-xs font-semibold text-dark-100">
            {t.userType}
          </span>
          <div className="inline-flex gap-2 rounded-xl border border-dark-450/70 bg-dark-800/70 p-1">
            <Button
              variant={value.locationType === 'rural' ? 'filled' : 'flat'}
              color={value.locationType === 'rural' ? 'secondary' : 'neutral'}
              className="px-4 py-1.5 text-xs"
              onClick={() => handleTypeChange('rural')}
            >
              {t.rural}
            </Button>
            <Button
              variant={value.locationType === 'urban' ? 'filled' : 'flat'}
              color={value.locationType === 'urban' ? 'secondary' : 'neutral'}
              className="px-4 py-1.5 text-xs"
              onClick={() => handleTypeChange('urban')}
            >
              {t.urban}
            </Button>
          </div>
        </div>
      )}

      <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
        <Select
          label={t.state}
          value="state-ap"
          disabled
          prefix={<MapPin className="size-4" />}
          data={[
            {
              value: 'state-ap',
              label: language === 'te' ? 'ఆంధ్రప్రదేశ్' : 'Andhra Pradesh'
            }
          ]}
        />

        <Select
          label={t.district}
          value={value.districtId}
          onChange={(e) => handleDistrictChange(e.target.value)}
        >
          <option value="">-- {t.district} --</option>
          {districts.map((d) => (
            <option key={d.id} value={d.id}>
              {language === 'te' ? d.nameTe : d.name}
            </option>
          ))}
        </Select>

        {value.locationType === 'rural' ? (
          <>
            <Select
              label={t.mandal}
              value={value.mandalId ?? ''}
              disabled={!value.districtId}
              onChange={(e) => handleMandalChange(e.target.value)}
            >
              <option value="">-- {t.mandal} --</option>
              {mandals.map((m) => (
                <option key={m.id} value={m.id}>
                  {language === 'te' ? m.nameTe : m.name}
                </option>
              ))}
            </Select>

            <Select
              label={t.village}
              value={value.villageId ?? ''}
              disabled={!value.mandalId}
              onChange={(e) => handleVillageChange(e.target.value)}
            >
              <option value="">-- {t.village} --</option>
              {villages.map((v) => (
                <option key={v.id} value={v.id}>
                  {language === 'te' ? v.nameTe : v.name}
                </option>
              ))}
            </Select>
          </>
        ) : (
          <>
            <Select
              label={t.city}
              value={value.cityId ?? ''}
              disabled={!value.districtId}
              onChange={(e) => handleCityChange(e.target.value)}
            >
              <option value="">-- {t.city} --</option>
              {cities.map((c) => (
                <option key={c.id} value={c.id}>
                  {language === 'te' ? c.nameTe : c.name}
                </option>
              ))}
            </Select>

            <Select
              label={t.area}
              value={value.areaId ?? ''}
              disabled={!value.cityId}
              onChange={(e) => handleAreaChange(e.target.value)}
            >
              <option value="">-- {t.area} --</option>
              {areas.map((a) => (
                <option key={a.id} value={a.id}>
                  {language === 'te' ? a.nameTe : a.name}
                </option>
              ))}
            </Select>
          </>
        )}
      </div>

      <div>
        {matchedPincodes.length > 1 ? (
          <Select
            label={t.pincode}
            value={value.pincode}
            onChange={(e) => onChange({ ...value, pincode: e.target.value })}
          >
            <option value="">-- {t.pincode} --</option>
            {matchedPincodes.map((pin) => (
              <option key={pin} value={pin}>
                {pin}
              </option>
            ))}
          </Select>
        ) : (
          <Input
            label={
              <span className="inline-flex items-center gap-2">
                {t.pincode}
                {matchedPincodes.length === 1 && (
                  <Badge color="success" variant="soft">
                    {language === 'te' ? 'స్వయంచాలకంగా ఎంచుకోబడింది' : 'Auto-matched'}
                  </Badge>
                )}
              </span>
            }
            maxLength={6}
            placeholder="e.g. 521215"
            value={value.pincode}
            disabled={!leafId}
            error={
              !isPincodeValid
                ? language === 'te'
                  ? '6 అంకెల సరైన పిన్‌కోడ్ నమోదు చేయండి'
                  : 'Enter a valid 6-digit pincode not starting with 0'
                : undefined
            }
            onChange={(e) =>
              onChange({
                ...value,
                pincode: e.target.value.replace(/[^0-9]/g, '')
              })
            }
          />
        )}
      </div>
    </div>
  );
};
