
export type Json = string | number | boolean | null | { [key: string]: Json | undefined } | Json[]

export type Database = {
  
  "public": {
          Tables: {
            "attendance": {
                  Row: {
                    "id": string,"marked_at": string,"marked_by": string | null,"note": string | null,"session_id": string,"status": Database["public"]['Enums']["attendance_status"],"student_id": string
                  }
                  ComputedFields: never
                  Insert: {
                    "id"?: string,"marked_at"?: string,"marked_by"?: string | null,"note"?: string | null,"session_id": string,"status": Database["public"]['Enums']["attendance_status"],"student_id": string
                  }
                  Update: {
                    "id"?: string,"marked_at"?: string,"marked_by"?: string | null,"note"?: string | null,"session_id"?: string,"status"?: Database["public"]['Enums']["attendance_status"],"student_id"?: string
                  }
                  Relationships: [
                    {
      foreignKeyName: "attendance_session_id_fkey"
      columns: ["session_id"]
isOneToOne: false
      referencedRelation: "class_sessions"
      referencedColumns: ["id"]
    },{
      foreignKeyName: "attendance_student_id_fkey"
      columns: ["student_id"]
isOneToOne: false
      referencedRelation: "students"
      referencedColumns: ["id"]
    }
                  ]
                },"batches": {
                  Row: {
                    "capacity": number | null,"course_id": string,"created_at": string,"days_of_week": (number)[] | null,"duration_minutes": number | null,"end_date": string | null,"id": string,"instructor_id": string | null,"name": string,"start_date": string | null,"start_time": string | null,"status": Database["public"]['Enums']["batch_status"],"time_zone": string,"total_classes": number,"updated_at": string
                  }
                  ComputedFields: never
                  Insert: {
                    "capacity"?: number | null,"course_id": string,"created_at"?: string,"days_of_week"?: (number)[] | null,"duration_minutes"?: number | null,"end_date"?: string | null,"id"?: string,"instructor_id"?: string | null,"name": string,"start_date"?: string | null,"start_time"?: string | null,"status"?: Database["public"]['Enums']["batch_status"],"time_zone"?: string,"total_classes": number,"updated_at"?: string
                  }
                  Update: {
                    "capacity"?: number | null,"course_id"?: string,"created_at"?: string,"days_of_week"?: (number)[] | null,"duration_minutes"?: number | null,"end_date"?: string | null,"id"?: string,"instructor_id"?: string | null,"name"?: string,"start_date"?: string | null,"start_time"?: string | null,"status"?: Database["public"]['Enums']["batch_status"],"time_zone"?: string,"total_classes"?: number,"updated_at"?: string
                  }
                  Relationships: [
                    {
      foreignKeyName: "batches_course_id_fkey"
      columns: ["course_id"]
isOneToOne: false
      referencedRelation: "courses"
      referencedColumns: ["id"]
    },{
      foreignKeyName: "batches_instructor_id_fkey"
      columns: ["instructor_id"]
isOneToOne: false
      referencedRelation: "profiles"
      referencedColumns: ["id"]
    }
                  ]
                },"class_sessions": {
                  Row: {
                    "batch_id": string,"created_at": string,"duration_minutes": number | null,"id": string,"meeting_url": string | null,"session_number": number,"starts_at": string,"status": Database["public"]['Enums']["session_status"],"topic": string | null,"updated_at": string
                  }
                  ComputedFields: never
                  Insert: {
                    "batch_id": string,"created_at"?: string,"duration_minutes"?: number | null,"id"?: string,"meeting_url"?: string | null,"session_number": number,"starts_at": string,"status"?: Database["public"]['Enums']["session_status"],"topic"?: string | null,"updated_at"?: string
                  }
                  Update: {
                    "batch_id"?: string,"created_at"?: string,"duration_minutes"?: number | null,"id"?: string,"meeting_url"?: string | null,"session_number"?: number,"starts_at"?: string,"status"?: Database["public"]['Enums']["session_status"],"topic"?: string | null,"updated_at"?: string
                  }
                  Relationships: [
                    {
      foreignKeyName: "class_sessions_batch_id_fkey"
      columns: ["batch_id"]
isOneToOne: false
      referencedRelation: "batch_catalog"
      referencedColumns: ["id"]
    },{
      foreignKeyName: "class_sessions_batch_id_fkey"
      columns: ["batch_id"]
isOneToOne: false
      referencedRelation: "batches"
      referencedColumns: ["id"]
    }
                  ]
                },"courses": {
                  Row: {
                    "age_group": string | null,"created_at": string,"default_total_classes": number | null,"description": string | null,"id": string,"is_published": boolean,"level": string | null,"slug": string,"title": string,"updated_at": string
                  }
                  ComputedFields: never
                  Insert: {
                    "age_group"?: string | null,"created_at"?: string,"default_total_classes"?: number | null,"description"?: string | null,"id"?: string,"is_published"?: boolean,"level"?: string | null,"slug": string,"title": string,"updated_at"?: string
                  }
                  Update: {
                    "age_group"?: string | null,"created_at"?: string,"default_total_classes"?: number | null,"description"?: string | null,"id"?: string,"is_published"?: boolean,"level"?: string | null,"slug"?: string,"title"?: string,"updated_at"?: string
                  }
                  Relationships: [
                    
                  ]
                },"enrollments": {
                  Row: {
                    "activated_at": string | null,"batch_id": string,"cancelled_at": string | null,"completed_at": string | null,"id": string,"note": string | null,"requested_at": string,"requested_by": string | null,"status": Database["public"]['Enums']["enrollment_status"],"student_id": string
                  }
                  ComputedFields: never
                  Insert: {
                    "activated_at"?: string | null,"batch_id": string,"cancelled_at"?: string | null,"completed_at"?: string | null,"id"?: string,"note"?: string | null,"requested_at"?: string,"requested_by"?: string | null,"status"?: Database["public"]['Enums']["enrollment_status"],"student_id": string
                  }
                  Update: {
                    "activated_at"?: string | null,"batch_id"?: string,"cancelled_at"?: string | null,"completed_at"?: string | null,"id"?: string,"note"?: string | null,"requested_at"?: string,"requested_by"?: string | null,"status"?: Database["public"]['Enums']["enrollment_status"],"student_id"?: string
                  }
                  Relationships: [
                    {
      foreignKeyName: "enrollments_batch_id_fkey"
      columns: ["batch_id"]
isOneToOne: false
      referencedRelation: "batch_catalog"
      referencedColumns: ["id"]
    },{
      foreignKeyName: "enrollments_batch_id_fkey"
      columns: ["batch_id"]
isOneToOne: false
      referencedRelation: "batches"
      referencedColumns: ["id"]
    },{
      foreignKeyName: "enrollments_student_id_fkey"
      columns: ["student_id"]
isOneToOne: false
      referencedRelation: "students"
      referencedColumns: ["id"]
    }
                  ]
                },"parent_students": {
                  Row: {
                    "created_at": string,"created_by": string | null,"parent_id": string,"relationship": string | null,"student_id": string
                  }
                  ComputedFields: never
                  Insert: {
                    "created_at"?: string,"created_by"?: string | null,"parent_id": string,"relationship"?: string | null,"student_id": string
                  }
                  Update: {
                    "created_at"?: string,"created_by"?: string | null,"parent_id"?: string,"relationship"?: string | null,"student_id"?: string
                  }
                  Relationships: [
                    {
      foreignKeyName: "parent_students_parent_id_fkey"
      columns: ["parent_id"]
isOneToOne: false
      referencedRelation: "profiles"
      referencedColumns: ["id"]
    },{
      foreignKeyName: "parent_students_student_id_fkey"
      columns: ["student_id"]
isOneToOne: false
      referencedRelation: "students"
      referencedColumns: ["id"]
    }
                  ]
                },"profiles": {
                  Row: {
                    "avatar_url": string | null,"created_at": string,"email": string,"full_name": string,"id": string,"phone": string | null,"profile_completed_at": string | null,"updated_at": string
                  }
                  ComputedFields: never
                  Insert: {
                    "avatar_url"?: string | null,"created_at"?: string,"email": string,"full_name": string,"id": string,"phone"?: string | null,"profile_completed_at"?: string | null,"updated_at"?: string
                  }
                  Update: {
                    "avatar_url"?: string | null,"created_at"?: string,"email"?: string,"full_name"?: string,"id"?: string,"phone"?: string | null,"profile_completed_at"?: string | null,"updated_at"?: string
                  }
                  Relationships: [
                    
                  ]
                },"students": {
                  Row: {
                    "city": string | null,"country": string | null,"created_at": string,"created_by": string | null,"date_of_birth": string | null,"full_name": string,"grade": string | null,"id": string,"school": string | null,"updated_at": string,"user_id": string | null
                  }
                  ComputedFields: never
                  Insert: {
                    "city"?: string | null,"country"?: string | null,"created_at"?: string,"created_by"?: string | null,"date_of_birth"?: string | null,"full_name": string,"grade"?: string | null,"id"?: string,"school"?: string | null,"updated_at"?: string,"user_id"?: string | null
                  }
                  Update: {
                    "city"?: string | null,"country"?: string | null,"created_at"?: string,"created_by"?: string | null,"date_of_birth"?: string | null,"full_name"?: string,"grade"?: string | null,"id"?: string,"school"?: string | null,"updated_at"?: string,"user_id"?: string | null
                  }
                  Relationships: [
                    
                  ]
                },"user_roles": {
                  Row: {
                    "granted_at": string,"granted_by": string | null,"role": Database["public"]['Enums']["app_role"],"user_id": string
                  }
                  ComputedFields: never
                  Insert: {
                    "granted_at"?: string,"granted_by"?: string | null,"role": Database["public"]['Enums']["app_role"],"user_id": string
                  }
                  Update: {
                    "granted_at"?: string,"granted_by"?: string | null,"role"?: Database["public"]['Enums']["app_role"],"user_id"?: string
                  }
                  Relationships: [
                    
                  ]
                }
          }
          Views: {
            "batch_catalog": {
                  Row: {
                    "capacity": number | null,"course_id": string,"course_slug": string,"course_title": string,"days_of_week": (number)[] | null,"duration_minutes": number | null,"end_date": string | null,"id": string,"instructor_name": string | null,"name": string,"seats_left": number | null,"start_date": string | null,"start_time": string | null,"time_zone": string,"total_classes": number
                  }
                  ComputedFields: never
                  Relationships: [
                    {
      foreignKeyName: "batches_course_id_fkey"
      columns: ["course_id"]
isOneToOne: false
      referencedRelation: "courses"
      referencedColumns: ["id"]
    }
                  ]
                },"student_course_progress": {
                  Row: {
                    "batch_id": string,"batch_name": string,"classes_absent": number | null,"classes_attended": number | null,"classes_held": number | null,"classes_late": number | null,"classes_remaining": number | null,"course_id": string,"course_title": string,"enrollment_id": string,"status": Database["public"]['Enums']["enrollment_status"],"student_id": string,"total_classes": number
                  }
                  ComputedFields: never
                  Relationships: [
                    {
      foreignKeyName: "batches_course_id_fkey"
      columns: ["course_id"]
isOneToOne: false
      referencedRelation: "courses"
      referencedColumns: ["id"]
    },{
      foreignKeyName: "enrollments_batch_id_fkey"
      columns: ["batch_id"]
isOneToOne: false
      referencedRelation: "batch_catalog"
      referencedColumns: ["id"]
    },{
      foreignKeyName: "enrollments_batch_id_fkey"
      columns: ["batch_id"]
isOneToOne: false
      referencedRelation: "batches"
      referencedColumns: ["id"]
    },{
      foreignKeyName: "enrollments_student_id_fkey"
      columns: ["student_id"]
isOneToOne: false
      referencedRelation: "students"
      referencedColumns: ["id"]
    }
                  ]
                }
          }
          Functions: {
            "add_child":
{ Args: { "p_date_of_birth"?: string,"p_full_name": string,"p_grade"?: string,"p_relationship"?: string,"p_school"?: string }; Returns: {
              "city": string | null,
"country": string | null,
"created_at": string,
"created_by": string | null,
"date_of_birth": string | null,
"full_name": string,
"grade": string | null,
"id": string,
"school": string | null,
"updated_at": string,
"user_id": string | null
            }
                          SetofOptions: {
        from: "*"
        to: "students"
        isOneToOne: true
        isSetofReturn: false
      } },
"cancel_enrollment":
{ Args: { "p_enrollment_id": string }; Returns: {
              "activated_at": string | null,
"batch_id": string,
"cancelled_at": string | null,
"completed_at": string | null,
"id": string,
"note": string | null,
"requested_at": string,
"requested_by": string | null,
"status": Database["public"]['Enums']["enrollment_status"],
"student_id": string
            }
                          SetofOptions: {
        from: "*"
        to: "enrollments"
        isOneToOne: true
        isSetofReturn: false
      } },
"generate_sessions":
{ Args: { "p_batch_id": string }; Returns: number
                           }
          }
          Enums: {
            "app_role": "parent"|"student"|"instructor"|"admin","attendance_status": "present"|"absent"|"late","batch_status": "draft"|"open"|"running"|"completed"|"cancelled","enrollment_status": "pending"|"active"|"completed"|"cancelled","session_status": "scheduled"|"held"|"cancelled"
          }
          CompositeTypes: {
            [_ in never]: never
          }
        }
}

type DatabaseWithoutInternals = Omit<Database, '__InternalSupabase'>

type DefaultSchema = DatabaseWithoutInternals[Extract<keyof Database, "public">]

export type Tables<
  DefaultSchemaTableNameOrOptions extends
    | keyof (DefaultSchema["Tables"] & DefaultSchema["Views"])
    | { schema: keyof DatabaseWithoutInternals },
  TableName extends DefaultSchemaTableNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof (DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"] &
        DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Views"])
    : never = never
> = DefaultSchemaTableNameOrOptions extends { schema: keyof DatabaseWithoutInternals }
  ? (DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"] &
      DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Views"])[TableName] extends {
      Row: infer R
    }
    ? R
    : never
  : DefaultSchemaTableNameOrOptions extends keyof (DefaultSchema["Tables"] & DefaultSchema["Views"])
  ? (DefaultSchema["Tables"] & DefaultSchema["Views"])[DefaultSchemaTableNameOrOptions] extends {
      Row: infer R
    }
    ? R
    : never
  : never

export type TablesInsert<
  DefaultSchemaTableNameOrOptions extends
    | keyof DefaultSchema["Tables"]
    | { schema: keyof DatabaseWithoutInternals },
  TableName extends DefaultSchemaTableNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"]
    : never = never
> = DefaultSchemaTableNameOrOptions extends { schema: keyof DatabaseWithoutInternals }
  ? DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"][TableName] extends {
      Insert: infer I
    }
    ? I
    : never
  : DefaultSchemaTableNameOrOptions extends keyof DefaultSchema["Tables"]
  ? DefaultSchema["Tables"][DefaultSchemaTableNameOrOptions] extends {
      Insert: infer I
    }
    ? I
    : never
  : never

export type TablesUpdate<
  DefaultSchemaTableNameOrOptions extends
    | keyof DefaultSchema["Tables"]
    | { schema: keyof DatabaseWithoutInternals },
  TableName extends DefaultSchemaTableNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"]
    : never = never
> = DefaultSchemaTableNameOrOptions extends { schema: keyof DatabaseWithoutInternals }
  ? DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"][TableName] extends {
      Update: infer U
    }
    ? U
    : never
  : DefaultSchemaTableNameOrOptions extends keyof DefaultSchema["Tables"]
  ? DefaultSchema["Tables"][DefaultSchemaTableNameOrOptions] extends {
      Update: infer U
    }
    ? U
    : never
  : never

export type Enums<
  DefaultSchemaEnumNameOrOptions extends
    | keyof DefaultSchema["Enums"]
    | { schema: keyof DatabaseWithoutInternals },
  EnumName extends DefaultSchemaEnumNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof DatabaseWithoutInternals[DefaultSchemaEnumNameOrOptions["schema"]]["Enums"]
    : never = never
> = DefaultSchemaEnumNameOrOptions extends { schema: keyof DatabaseWithoutInternals }
  ? DatabaseWithoutInternals[DefaultSchemaEnumNameOrOptions["schema"]]["Enums"][EnumName]
  : DefaultSchemaEnumNameOrOptions extends keyof DefaultSchema["Enums"]
  ? DefaultSchema["Enums"][DefaultSchemaEnumNameOrOptions]
  : never

export type CompositeTypes<
  PublicCompositeTypeNameOrOptions extends
    | keyof DefaultSchema["CompositeTypes"]
    | { schema: keyof DatabaseWithoutInternals },
  CompositeTypeName extends PublicCompositeTypeNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof DatabaseWithoutInternals[PublicCompositeTypeNameOrOptions["schema"]]["CompositeTypes"]
    : never = never
> = PublicCompositeTypeNameOrOptions extends { schema: keyof DatabaseWithoutInternals }
  ? DatabaseWithoutInternals[PublicCompositeTypeNameOrOptions["schema"]]["CompositeTypes"][CompositeTypeName]
  : PublicCompositeTypeNameOrOptions extends keyof DefaultSchema["CompositeTypes"]
  ? DefaultSchema["CompositeTypes"][PublicCompositeTypeNameOrOptions]
  : never

export const Constants = {
  "public": {
          Enums: {
            "app_role": ["parent", "student", "instructor", "admin"],"attendance_status": ["present", "absent", "late"],"batch_status": ["draft", "open", "running", "completed", "cancelled"],"enrollment_status": ["pending", "active", "completed", "cancelled"],"session_status": ["scheduled", "held", "cancelled"]
          }
        }
} as const
