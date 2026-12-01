import { ExternalLink, MapPin } from "lucide-react";

export interface MapValue { address: string; formattedAddress?: string; latitude?: number; longitude?: number; placeId?: string }

const googleMapsSearchUrl = (destination: string) => `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(destination)}`;

export const MapPicker = ({ value, onChange, error }: { value: MapValue; onChange: (value: MapValue) => void; error?: string }) => {
  const destination = value.latitude !== undefined && value.longitude !== undefined ? `${value.latitude},${value.longitude}` : value.address.trim();
  const mapsUrl = destination ? googleMapsSearchUrl(destination) : "https://www.google.com/maps";

  return <div className="space-y-3"><label><span className="field-label">Địa chỉ tổ chức</span><div className="relative"><MapPin className="absolute left-3 top-3 h-5 w-5 text-slate-400" /><input required name="address" minLength={5} maxLength={191} aria-invalid={!!error} aria-describedby="address-error" className="form-control pl-10" value={value.address} onChange={(event) => onChange({ ...value, address: event.target.value, formattedAddress: event.target.value })} placeholder="Số nhà, đường, phường/xã, tỉnh/thành" /></div>{error && <span id="address-error" role="alert" className="mt-1 block text-sm text-red-700">{error}</span>}</label><div className="rounded-md border border-primary-100 bg-primary-50 p-4"><p className="text-sm leading-6 text-primary-900">Địa chỉ sẽ được lưu vào hợp đồng. Bạn có thể mở Google Maps để kiểm tra vị trí trước khi xác nhận.</p><a href={mapsUrl} target="_blank" rel="noreferrer" className="mt-3 inline-flex items-center gap-2 rounded-md border border-primary-200 bg-white px-4 py-2.5 text-sm font-semibold text-primary-700 transition hover:border-primary-400 hover:bg-primary-100"><ExternalLink className="h-4 w-4" />Xem trên Google Maps</a></div>{value.latitude !== undefined && value.longitude !== undefined && <p className="text-xs text-slate-500">Tọa độ: {value.latitude.toFixed(6)}, {value.longitude?.toFixed(6)}</p>}</div>;
};
