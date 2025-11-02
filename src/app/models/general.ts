export interface ProjectDetail {
  id: number;
  metId: number;
  type: string;
  name: string;
  description: string;
  param1?: string;
  status?: number;
  createdDatetime?: string;
  updatedDatetime?: string;
  imageUrl?: string;
}

export interface GeneralContent {
  id: number;
  projectName: string;
  projectShortName?: string;
  logo?: string;
  email?: string;
  descriptionTitle?: string;
  descriptionSubTitle?: string;
  descriptionOverview?: string;
  address1?: string;
  address2?: string;
  address3?: string;
  countryCode?: string;
  phoneNo?: string;
  projectDetails?: ProjectDetail[];
}

export interface GeneralJson {
  response: string;
  content: GeneralContent | null;
  content2?: any;
  content3?: any;
  pagination?: any;
}