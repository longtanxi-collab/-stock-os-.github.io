export type ContactType = "wechat" | "email" | "phone";

export type UserType =
  | "自媒体创作者"
  | "电商卖家"
  | "短视频运营"
  | "直播运营"
  | "企业市场部"
  | "MCN / 代运营"
  | "其他";

export type WeeklyVolume = "1-5条" | "6-20条" | "21-50条" | "50条以上";

export type WillingnessToPay =
  | "暂时不付费，只想试用"
  | "¥19-39/月"
  | "¥49-99/月"
  | "¥199/月以上"
  | "按团队账号付费";

export type WaitlistLead = {
  id: string;
  createdAt: string;
  name: string;
  contact: string;
  contactType: ContactType;
  userType: UserType;
  platforms: string[];
  weeklyVolume: WeeklyVolume;
  painPoints: string[];
  willingnessToPay: WillingnessToPay;
  note: string;
};
