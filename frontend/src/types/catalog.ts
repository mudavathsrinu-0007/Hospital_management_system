// Matches backend DepartmentResponse.java
export interface Department {
  id: number;
  name: string;
  description: string | null;
}

// Matches backend TreatmentResponse.java
export interface Treatment {
  id: number;
  name: string;
  description: string | null;
  cost: number;
}
