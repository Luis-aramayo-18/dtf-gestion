export interface Service {
  id: string;
  name: string;
  unit_type: string;
  roll_width_cm: number;
  price_per_unit: number;
  cost_per_unit: number;
  is_active: boolean;
}

export interface ServiceFormData {
  name: string;
  roll_width_cm: number;
  price_per_unit: string;
  cost_per_unit: string;
}