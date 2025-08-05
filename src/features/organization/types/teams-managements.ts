export type Team = {
  id: number;
  name: string;
  all_projects: boolean;
  can_access_all_audit_projects: boolean;
  can_approve_audit_work: boolean;
  can_change_assets: boolean;
  can_change_audit_criticality_rating_properties: boolean;
  can_change_audit_criticality_ratings: boolean;
  can_change_audit_measurement_classes: boolean;
  can_change_audit_measurement_properties: boolean;
  can_change_audit_work_programs: boolean;
  can_change_audits: boolean;
  can_change_audits_files: boolean;
  can_change_business_units: boolean;
  can_change_contacts: boolean;
  can_change_organizer_settings: boolean;
  can_change_project_settings: boolean;
  can_change_risk_measurement_classes: boolean;
  can_change_risk_measurement_properties: boolean;
  can_change_risk_rating_properties: boolean;
  can_change_risk_ratings: boolean;
  can_change_risks: boolean;
  can_change_teams: boolean;
  can_change_third_parties: boolean;
  can_create_assets: boolean;
  can_create_audits: boolean;
  can_create_contacts: boolean;
  can_create_projects: boolean;
  can_create_risks: boolean;
  can_create_third_parties: boolean;
  can_delete_assets: boolean;
  can_delete_contacts: boolean;
  can_delete_risks: boolean;
  can_delete_third_parties: boolean;
  can_manage_audit_assignments: boolean;
  can_perform_audit_work: boolean;
  can_reject_audit_work: boolean;
  can_respond_to_findings: boolean;
  can_upload_audit_documents: boolean;
  can_view_assets: boolean;
  can_view_assigned_audits_only: boolean;
  can_view_business_units: boolean;
  can_view_contacts: boolean;
  can_view_risks: boolean;
  can_view_third_parties: boolean;
  can_view_audits: boolean;
  members: TeamMember[];
};

export type TeamPermission = Omit<Team, "members" | "id" | "name">;

export type TeamMember = {
  id: number;
  email: string;
  fullname: string;
  require_2fa: boolean;
};

export type TeamCreate = Omit<Team, "id">;
export type TeamUpdate = Partial<TeamCreate>;
export type TeamMemberInvite = Pick<TeamMember, "email">;

export type TeamInvite = {
  id: number;
  email: string;
  status: "pending" | "accepted" | "rejected";
  created_at: string;
};
