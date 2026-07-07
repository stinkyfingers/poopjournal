export type UserData = {
    poops: Poop[];
    foods: Food[];
}

export type Poop = {
  id: string;
  user_id: string;
  bristol_scale: number;
  urgency: number;
  tags?: string[];
  notes?: string;
  timestamp: Date;
};

export type Food = {
  id: string;
  user_id: string;
  name: string;
  description?: string;
  tags?: string[];
  timestamp: Date;
};

export type Alert = {
  food: string;
  poop: string;
};