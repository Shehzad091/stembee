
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
                },"course_access": {
                  Row: {
                    "approval_notified_at": string | null,"course_id": string,"decided_at": string | null,"decided_by": string | null,"id": string,"note": string | null,"request_notified_at": string | null,"requested_at": string,"requested_by": string | null,"status": Database["public"]['Enums']["access_status"],"student_id": string
                  }
                  ComputedFields: never
                  Insert: {
                    "approval_notified_at"?: string | null,"course_id": string,"decided_at"?: string | null,"decided_by"?: string | null,"id"?: string,"note"?: string | null,"request_notified_at"?: string | null,"requested_at"?: string,"requested_by"?: string | null,"status"?: Database["public"]['Enums']["access_status"],"student_id": string
                  }
                  Update: {
                    "approval_notified_at"?: string | null,"course_id"?: string,"decided_at"?: string | null,"decided_by"?: string | null,"id"?: string,"note"?: string | null,"request_notified_at"?: string | null,"requested_at"?: string,"requested_by"?: string | null,"status"?: Database["public"]['Enums']["access_status"],"student_id"?: string
                  }
                  Relationships: [
                    {
      foreignKeyName: "course_access_course_id_fkey"
      columns: ["course_id"]
isOneToOne: false
      referencedRelation: "courses"
      referencedColumns: ["id"]
    },{
      foreignKeyName: "course_access_student_id_fkey"
      columns: ["student_id"]
isOneToOne: false
      referencedRelation: "students"
      referencedColumns: ["id"]
    }
                  ]
                },"course_completions": {
                  Row: {
                    "certificate_code": string,"completed_at": string,"course_id": string,"student_id": string
                  }
                  ComputedFields: never
                  Insert: {
                    "certificate_code": string,"completed_at"?: string,"course_id": string,"student_id": string
                  }
                  Update: {
                    "certificate_code"?: string,"completed_at"?: string,"course_id"?: string,"student_id"?: string
                  }
                  Relationships: [
                    {
      foreignKeyName: "course_completions_course_id_fkey"
      columns: ["course_id"]
isOneToOne: false
      referencedRelation: "courses"
      referencedColumns: ["id"]
    },{
      foreignKeyName: "course_completions_student_id_fkey"
      columns: ["student_id"]
isOneToOne: false
      referencedRelation: "students"
      referencedColumns: ["id"]
    }
                  ]
                },"course_modules": {
                  Row: {
                    "course_id": string,"created_at": string,"id": string,"is_published": boolean,"position": number,"title": string,"updated_at": string
                  }
                  ComputedFields: never
                  Insert: {
                    "course_id": string,"created_at"?: string,"id"?: string,"is_published"?: boolean,"position"?: number,"title": string,"updated_at"?: string
                  }
                  Update: {
                    "course_id"?: string,"created_at"?: string,"id"?: string,"is_published"?: boolean,"position"?: number,"title"?: string,"updated_at"?: string
                  }
                  Relationships: [
                    {
      foreignKeyName: "course_modules_course_id_fkey"
      columns: ["course_id"]
isOneToOne: false
      referencedRelation: "courses"
      referencedColumns: ["id"]
    }
                  ]
                },"courses": {
                  Row: {
                    "access_instructions": string | null,"age_group": string | null,"created_at": string,"default_total_classes": number | null,"description": string | null,"id": string,"is_published": boolean,"is_self_paced": boolean,"language_label": string,"level": string | null,"slug": string,"summary": string | null,"thumbnail_url": string | null,"title": string,"updated_at": string
                  }
                  ComputedFields: never
                  Insert: {
                    "access_instructions"?: string | null,"age_group"?: string | null,"created_at"?: string,"default_total_classes"?: number | null,"description"?: string | null,"id"?: string,"is_published"?: boolean,"is_self_paced"?: boolean,"language_label"?: string,"level"?: string | null,"slug": string,"summary"?: string | null,"thumbnail_url"?: string | null,"title": string,"updated_at"?: string
                  }
                  Update: {
                    "access_instructions"?: string | null,"age_group"?: string | null,"created_at"?: string,"default_total_classes"?: number | null,"description"?: string | null,"id"?: string,"is_published"?: boolean,"is_self_paced"?: boolean,"language_label"?: string,"level"?: string | null,"slug"?: string,"summary"?: string | null,"thumbnail_url"?: string | null,"title"?: string,"updated_at"?: string
                  }
                  Relationships: [
                    
                  ]
                },"enrollments": {
                  Row: {
                    "activated_at": string | null,"approval_notified_at": string | null,"batch_id": string,"cancelled_at": string | null,"completed_at": string | null,"id": string,"note": string | null,"request_notified_at": string | null,"requested_at": string,"requested_by": string | null,"status": Database["public"]['Enums']["enrollment_status"],"student_id": string
                  }
                  ComputedFields: never
                  Insert: {
                    "activated_at"?: string | null,"approval_notified_at"?: string | null,"batch_id": string,"cancelled_at"?: string | null,"completed_at"?: string | null,"id"?: string,"note"?: string | null,"request_notified_at"?: string | null,"requested_at"?: string,"requested_by"?: string | null,"status"?: Database["public"]['Enums']["enrollment_status"],"student_id": string
                  }
                  Update: {
                    "activated_at"?: string | null,"approval_notified_at"?: string | null,"batch_id"?: string,"cancelled_at"?: string | null,"completed_at"?: string | null,"id"?: string,"note"?: string | null,"request_notified_at"?: string | null,"requested_at"?: string,"requested_by"?: string | null,"status"?: Database["public"]['Enums']["enrollment_status"],"student_id"?: string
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
                },"lesson_content": {
                  Row: {
                    "lesson_id": string,"notes": string | null,"project_instructions": string | null,"updated_at": string,"youtube_video_id": string | null
                  }
                  ComputedFields: never
                  Insert: {
                    "lesson_id": string,"notes"?: string | null,"project_instructions"?: string | null,"updated_at"?: string,"youtube_video_id"?: string | null
                  }
                  Update: {
                    "lesson_id"?: string,"notes"?: string | null,"project_instructions"?: string | null,"updated_at"?: string,"youtube_video_id"?: string | null
                  }
                  Relationships: [
                    {
      foreignKeyName: "lesson_content_lesson_id_fkey"
      columns: ["lesson_id"]
isOneToOne: true
      referencedRelation: "lessons"
      referencedColumns: ["id"]
    }
                  ]
                },"lesson_materials": {
                  Row: {
                    "created_at": string,"id": string,"lesson_id": string,"size_bytes": number | null,"storage_path": string,"title": string
                  }
                  ComputedFields: never
                  Insert: {
                    "created_at"?: string,"id"?: string,"lesson_id": string,"size_bytes"?: number | null,"storage_path": string,"title": string
                  }
                  Update: {
                    "created_at"?: string,"id"?: string,"lesson_id"?: string,"size_bytes"?: number | null,"storage_path"?: string,"title"?: string
                  }
                  Relationships: [
                    {
      foreignKeyName: "lesson_materials_lesson_id_fkey"
      columns: ["lesson_id"]
isOneToOne: false
      referencedRelation: "lessons"
      referencedColumns: ["id"]
    }
                  ]
                },"lesson_progress": {
                  Row: {
                    "completed_at": string | null,"last_position_seconds": number,"lesson_id": string,"started_at": string,"status": Database["public"]['Enums']["progress_status"],"student_id": string,"updated_at": string
                  }
                  ComputedFields: never
                  Insert: {
                    "completed_at"?: string | null,"last_position_seconds"?: number,"lesson_id": string,"started_at"?: string,"status"?: Database["public"]['Enums']["progress_status"],"student_id": string,"updated_at"?: string
                  }
                  Update: {
                    "completed_at"?: string | null,"last_position_seconds"?: number,"lesson_id"?: string,"started_at"?: string,"status"?: Database["public"]['Enums']["progress_status"],"student_id"?: string,"updated_at"?: string
                  }
                  Relationships: [
                    {
      foreignKeyName: "lesson_progress_lesson_id_fkey"
      columns: ["lesson_id"]
isOneToOne: false
      referencedRelation: "lessons"
      referencedColumns: ["id"]
    },{
      foreignKeyName: "lesson_progress_student_id_fkey"
      columns: ["student_id"]
isOneToOne: false
      referencedRelation: "students"
      referencedColumns: ["id"]
    }
                  ]
                },"lessons": {
                  Row: {
                    "created_at": string,"duration_minutes": number | null,"id": string,"is_preview": boolean,"is_published": boolean,"kind": Database["public"]['Enums']["lesson_kind"],"module_id": string,"position": number,"title": string,"updated_at": string
                  }
                  ComputedFields: never
                  Insert: {
                    "created_at"?: string,"duration_minutes"?: number | null,"id"?: string,"is_preview"?: boolean,"is_published"?: boolean,"kind"?: Database["public"]['Enums']["lesson_kind"],"module_id": string,"position"?: number,"title": string,"updated_at"?: string
                  }
                  Update: {
                    "created_at"?: string,"duration_minutes"?: number | null,"id"?: string,"is_preview"?: boolean,"is_published"?: boolean,"kind"?: Database["public"]['Enums']["lesson_kind"],"module_id"?: string,"position"?: number,"title"?: string,"updated_at"?: string
                  }
                  Relationships: [
                    {
      foreignKeyName: "lessons_module_id_fkey"
      columns: ["module_id"]
isOneToOne: false
      referencedRelation: "course_modules"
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
                },"project_submissions": {
                  Row: {
                    "feedback": string | null,"id": string,"lesson_id": string,"link_url": string | null,"note": string | null,"reviewed_at": string | null,"reviewed_by": string | null,"status": Database["public"]['Enums']["submission_status"],"student_id": string,"submitted_at": string
                  }
                  ComputedFields: never
                  Insert: {
                    "feedback"?: string | null,"id"?: string,"lesson_id": string,"link_url"?: string | null,"note"?: string | null,"reviewed_at"?: string | null,"reviewed_by"?: string | null,"status"?: Database["public"]['Enums']["submission_status"],"student_id": string,"submitted_at"?: string
                  }
                  Update: {
                    "feedback"?: string | null,"id"?: string,"lesson_id"?: string,"link_url"?: string | null,"note"?: string | null,"reviewed_at"?: string | null,"reviewed_by"?: string | null,"status"?: Database["public"]['Enums']["submission_status"],"student_id"?: string,"submitted_at"?: string
                  }
                  Relationships: [
                    {
      foreignKeyName: "project_submissions_lesson_id_fkey"
      columns: ["lesson_id"]
isOneToOne: false
      referencedRelation: "lessons"
      referencedColumns: ["id"]
    },{
      foreignKeyName: "project_submissions_student_id_fkey"
      columns: ["student_id"]
isOneToOne: false
      referencedRelation: "students"
      referencedColumns: ["id"]
    }
                  ]
                },"quiz_answers": {
                  Row: {
                    "answer_index": number,"explanation": string | null,"question_id": string
                  }
                  ComputedFields: never
                  Insert: {
                    "answer_index": number,"explanation"?: string | null,"question_id": string
                  }
                  Update: {
                    "answer_index"?: number,"explanation"?: string | null,"question_id"?: string
                  }
                  Relationships: [
                    {
      foreignKeyName: "quiz_answers_question_id_fkey"
      columns: ["question_id"]
isOneToOne: true
      referencedRelation: "quiz_questions"
      referencedColumns: ["id"]
    }
                  ]
                },"quiz_attempts": {
                  Row: {
                    "answers": (number)[],"created_at": string,"id": string,"lesson_id": string,"score": number,"student_id": string,"total": number
                  }
                  ComputedFields: never
                  Insert: {
                    "answers": (number)[],"created_at"?: string,"id"?: string,"lesson_id": string,"score": number,"student_id": string,"total": number
                  }
                  Update: {
                    "answers"?: (number)[],"created_at"?: string,"id"?: string,"lesson_id"?: string,"score"?: number,"student_id"?: string,"total"?: number
                  }
                  Relationships: [
                    {
      foreignKeyName: "quiz_attempts_lesson_id_fkey"
      columns: ["lesson_id"]
isOneToOne: false
      referencedRelation: "lessons"
      referencedColumns: ["id"]
    },{
      foreignKeyName: "quiz_attempts_student_id_fkey"
      columns: ["student_id"]
isOneToOne: false
      referencedRelation: "students"
      referencedColumns: ["id"]
    }
                  ]
                },"quiz_questions": {
                  Row: {
                    "created_at": string,"id": string,"lesson_id": string,"options": (string)[],"position": number,"question": string
                  }
                  ComputedFields: never
                  Insert: {
                    "created_at"?: string,"id"?: string,"lesson_id": string,"options": (string)[],"position"?: number,"question": string
                  }
                  Update: {
                    "created_at"?: string,"id"?: string,"lesson_id"?: string,"options"?: (string)[],"position"?: number,"question"?: string
                  }
                  Relationships: [
                    {
      foreignKeyName: "quiz_questions_lesson_id_fkey"
      columns: ["lesson_id"]
isOneToOne: false
      referencedRelation: "lessons"
      referencedColumns: ["id"]
    }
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
                },"trial_bookings": {
                  Row: {
                    "child_grade": string | null,"created_at": string,"email": string,"id": string,"notified_at": string | null,"parent_name": string,"phone": string,"slot_start": string,"status": Database["public"]['Enums']["trial_status"],"time_zone": string,"user_id": string | null
                  }
                  ComputedFields: never
                  Insert: {
                    "child_grade"?: string | null,"created_at"?: string,"email": string,"id"?: string,"notified_at"?: string | null,"parent_name": string,"phone": string,"slot_start": string,"status"?: Database["public"]['Enums']["trial_status"],"time_zone"?: string,"user_id"?: string | null
                  }
                  Update: {
                    "child_grade"?: string | null,"created_at"?: string,"email"?: string,"id"?: string,"notified_at"?: string | null,"parent_name"?: string,"phone"?: string,"slot_start"?: string,"status"?: Database["public"]['Enums']["trial_status"],"time_zone"?: string,"user_id"?: string | null
                  }
                  Relationships: [
                    
                  ]
                },"trial_settings": {
                  Row: {
                    "id": boolean,"max_days_ahead": number,"min_notice_hours": number,"slot_capacity": number,"slot_times_utc": (string)[],"updated_at": string
                  }
                  ComputedFields: never
                  Insert: {
                    "id"?: boolean,"max_days_ahead"?: number,"min_notice_hours"?: number,"slot_capacity"?: number,"slot_times_utc"?: (string)[],"updated_at"?: string
                  }
                  Update: {
                    "id"?: boolean,"max_days_ahead"?: number,"min_notice_hours"?: number,"slot_capacity"?: number,"slot_times_utc"?: (string)[],"updated_at"?: string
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
                },"workshop_registrations": {
                  Row: {
                    "city": string | null,"coding_experience": string | null,"country": string | null,"created_at": string,"guardian_consent": boolean,"guardian_email": string,"guardian_name": string,"guardian_phone": string | null,"id": string,"notified_at": string | null,"status": Database["public"]['Enums']["registration_status"],"student_age": number | null,"student_grade": string | null,"student_id": string | null,"student_name": string,"user_id": string | null,"workshop_id": string
                  }
                  ComputedFields: never
                  Insert: {
                    "city"?: string | null,"coding_experience"?: string | null,"country"?: string | null,"created_at"?: string,"guardian_consent": boolean,"guardian_email": string,"guardian_name": string,"guardian_phone"?: string | null,"id"?: string,"notified_at"?: string | null,"status"?: Database["public"]['Enums']["registration_status"],"student_age"?: number | null,"student_grade"?: string | null,"student_id"?: string | null,"student_name": string,"user_id"?: string | null,"workshop_id": string
                  }
                  Update: {
                    "city"?: string | null,"coding_experience"?: string | null,"country"?: string | null,"created_at"?: string,"guardian_consent"?: boolean,"guardian_email"?: string,"guardian_name"?: string,"guardian_phone"?: string | null,"id"?: string,"notified_at"?: string | null,"status"?: Database["public"]['Enums']["registration_status"],"student_age"?: number | null,"student_grade"?: string | null,"student_id"?: string | null,"student_name"?: string,"user_id"?: string | null,"workshop_id"?: string
                  }
                  Relationships: [
                    {
      foreignKeyName: "workshop_registrations_student_id_fkey"
      columns: ["student_id"]
isOneToOne: false
      referencedRelation: "students"
      referencedColumns: ["id"]
    },{
      foreignKeyName: "workshop_registrations_workshop_id_fkey"
      columns: ["workshop_id"]
isOneToOne: false
      referencedRelation: "workshops"
      referencedColumns: ["id"]
    }
                  ]
                },"workshops": {
                  Row: {
                    "age_max": number | null,"age_min": number | null,"created_at": string,"description": string | null,"duration_minutes": number | null,"format": string | null,"id": string,"instructor_id": string | null,"is_free": boolean,"price": number | null,"registration_closes_at": string | null,"seat_limit": number,"slug": string,"starts_at": string,"status": Database["public"]['Enums']["workshop_status"],"title": string,"updated_at": string
                  }
                  ComputedFields: never
                  Insert: {
                    "age_max"?: number | null,"age_min"?: number | null,"created_at"?: string,"description"?: string | null,"duration_minutes"?: number | null,"format"?: string | null,"id"?: string,"instructor_id"?: string | null,"is_free"?: boolean,"price"?: number | null,"registration_closes_at"?: string | null,"seat_limit": number,"slug": string,"starts_at": string,"status"?: Database["public"]['Enums']["workshop_status"],"title": string,"updated_at"?: string
                  }
                  Update: {
                    "age_max"?: number | null,"age_min"?: number | null,"created_at"?: string,"description"?: string | null,"duration_minutes"?: number | null,"format"?: string | null,"id"?: string,"instructor_id"?: string | null,"is_free"?: boolean,"price"?: number | null,"registration_closes_at"?: string | null,"seat_limit"?: number,"slug"?: string,"starts_at"?: string,"status"?: Database["public"]['Enums']["workshop_status"],"title"?: string,"updated_at"?: string
                  }
                  Relationships: [
                    {
      foreignKeyName: "workshops_instructor_id_fkey"
      columns: ["instructor_id"]
isOneToOne: false
      referencedRelation: "profiles"
      referencedColumns: ["id"]
    }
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
"admin_grant_course_access":
{ Args: { "p_course_id": string,"p_student_id": string }; Returns: {
              "approval_notified_at": string | null,
"course_id": string,
"decided_at": string | null,
"decided_by": string | null,
"id": string,
"note": string | null,
"request_notified_at": string | null,
"requested_at": string,
"requested_by": string | null,
"status": Database["public"]['Enums']["access_status"],
"student_id": string
            }
                          SetofOptions: {
        from: "*"
        to: "course_access"
        isOneToOne: true
        isSetofReturn: false
      } },
"book_trial":
{ Args: { "p_child_grade"?: string,"p_email": string,"p_parent_name": string,"p_phone": string,"p_slot_start": string,"p_time_zone"?: string }; Returns: Json
                           },
"cancel_enrollment":
{ Args: { "p_enrollment_id": string }; Returns: {
              "activated_at": string | null,
"approval_notified_at": string | null,
"batch_id": string,
"cancelled_at": string | null,
"completed_at": string | null,
"id": string,
"note": string | null,
"request_notified_at": string | null,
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
"cancel_workshop_registration":
{ Args: { "p_registration_id": string }; Returns: Json
                           },
"claim_guest_records":
{ Args: Record<PropertyKey, never>; Returns: number
                           },
"generate_sessions":
{ Args: { "p_batch_id": string }; Returns: number
                           },
"record_lesson_progress":
{ Args: { "p_completed"?: boolean,"p_lesson_id": string,"p_position_seconds"?: number,"p_student_id": string }; Returns: {
              "completed_at": string | null,
"last_position_seconds": number,
"lesson_id": string,
"started_at": string,
"status": Database["public"]['Enums']["progress_status"],
"student_id": string,
"updated_at": string
            }
                          SetofOptions: {
        from: "*"
        to: "lesson_progress"
        isOneToOne: true
        isSetofReturn: false
      } },
"register_for_workshop":
{ Args: { "p_city"?: string,"p_coding_experience"?: string,"p_country"?: string,"p_guardian_consent": boolean,"p_guardian_email": string,"p_guardian_name": string,"p_guardian_phone"?: string,"p_student_age"?: number,"p_student_grade"?: string,"p_student_id"?: string,"p_student_name": string,"p_workshop_id": string }; Returns: Json
                           },
"request_course_access":
{ Args: { "p_course_id": string,"p_student_id": string }; Returns: {
              "approval_notified_at": string | null,
"course_id": string,
"decided_at": string | null,
"decided_by": string | null,
"id": string,
"note": string | null,
"request_notified_at": string | null,
"requested_at": string,
"requested_by": string | null,
"status": Database["public"]['Enums']["access_status"],
"student_id": string
            }
                          SetofOptions: {
        from: "*"
        to: "course_access"
        isOneToOne: true
        isSetofReturn: false
      } },
"submit_project":
{ Args: { "p_lesson_id": string,"p_link_url": string,"p_note"?: string,"p_student_id": string }; Returns: {
              "feedback": string | null,
"id": string,
"lesson_id": string,
"link_url": string | null,
"note": string | null,
"reviewed_at": string | null,
"reviewed_by": string | null,
"status": Database["public"]['Enums']["submission_status"],
"student_id": string,
"submitted_at": string
            }
                          SetofOptions: {
        from: "*"
        to: "project_submissions"
        isOneToOne: true
        isSetofReturn: false
      } },
"submit_quiz":
{ Args: { "p_answers": (number)[],"p_lesson_id": string,"p_student_id": string }; Returns: Json
                           },
"trial_slot_availability":
{ Args: Record<PropertyKey, never>; Returns: {
              "booked": number,"capacity": number,"slot_start": string
            }[]
                           },
"verify_certificate":
{ Args: { "p_code": string }; Returns: Json
                           },
"workshop_seats_left":
{ Args: { "p_workshop_id": string }; Returns: number
                           }
          }
          Enums: {
            "access_status": "pending"|"active"|"revoked","app_role": "parent"|"student"|"instructor"|"admin","attendance_status": "present"|"absent"|"late","batch_status": "draft"|"open"|"running"|"completed"|"cancelled","enrollment_status": "pending"|"active"|"completed"|"cancelled","lesson_kind": "video"|"reading"|"quiz"|"project","progress_status": "started"|"completed","registration_status": "confirmed"|"waitlisted"|"cancelled","session_status": "scheduled"|"held"|"cancelled","submission_status": "submitted"|"reviewed","trial_status": "booked"|"attended"|"no_show"|"cancelled","workshop_status": "draft"|"published"|"cancelled"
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
            "access_status": ["pending", "active", "revoked"],"app_role": ["parent", "student", "instructor", "admin"],"attendance_status": ["present", "absent", "late"],"batch_status": ["draft", "open", "running", "completed", "cancelled"],"enrollment_status": ["pending", "active", "completed", "cancelled"],"lesson_kind": ["video", "reading", "quiz", "project"],"progress_status": ["started", "completed"],"registration_status": ["confirmed", "waitlisted", "cancelled"],"session_status": ["scheduled", "held", "cancelled"],"submission_status": ["submitted", "reviewed"],"trial_status": ["booked", "attended", "no_show", "cancelled"],"workshop_status": ["draft", "published", "cancelled"]
          }
        }
} as const
