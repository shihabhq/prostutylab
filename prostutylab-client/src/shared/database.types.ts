// GENERATED FROM /shared. DO NOT EDIT HERE.
export type Json =
  | string
  | number
  | boolean
  | null
  | { [key: string]: Json | undefined }
  | Json[]

export type Database = {
  // Allows to automatically instantiate createClient with right options
  // instead of createClient<Database, { PostgrestVersion: 'XX' }>(URL, KEY)
  __InternalSupabase: {
    PostgrestVersion: "17.1"
  }
  public: {
    Tables: {
      announcements: {
        Row: {
          batch_id: string | null
          body: string | null
          created_at: string
          ends_at: string | null
          id: string
          link: string | null
          starts_at: string
          title: string
          updated_at: string | null
        }
        Insert: {
          batch_id?: string | null
          body?: string | null
          created_at?: string
          ends_at?: string | null
          id?: string
          link?: string | null
          starts_at?: string
          title: string
          updated_at?: string | null
        }
        Update: {
          batch_id?: string | null
          body?: string | null
          created_at?: string
          ends_at?: string | null
          id?: string
          link?: string | null
          starts_at?: string
          title?: string
          updated_at?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "announcements_batch_id_fkey"
            columns: ["batch_id"]
            isOneToOne: false
            referencedRelation: "batches"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "announcements_batch_id_fkey"
            columns: ["batch_id"]
            isOneToOne: false
            referencedRelation: "public_batches"
            referencedColumns: ["id"]
          },
        ]
      }
      attempt_answers: {
        Row: {
          answered_at: string | null
          attempt_id: string
          created_at: string
          id: string
          is_correct: boolean | null
          marked_for_review: boolean
          question_id: string
          selected_option_id: string | null
          updated_at: string | null
        }
        Insert: {
          answered_at?: string | null
          attempt_id: string
          created_at?: string
          id?: string
          is_correct?: boolean | null
          marked_for_review?: boolean
          question_id: string
          selected_option_id?: string | null
          updated_at?: string | null
        }
        Update: {
          answered_at?: string | null
          attempt_id?: string
          created_at?: string
          id?: string
          is_correct?: boolean | null
          marked_for_review?: boolean
          question_id?: string
          selected_option_id?: string | null
          updated_at?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "attempt_answers_attempt_id_fkey"
            columns: ["attempt_id"]
            isOneToOne: false
            referencedRelation: "attempts"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "attempt_answers_question_id_fkey"
            columns: ["question_id"]
            isOneToOne: false
            referencedRelation: "public_sample_questions"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "attempt_answers_question_id_fkey"
            columns: ["question_id"]
            isOneToOne: false
            referencedRelation: "questions"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "attempt_answers_selected_option_id_fkey"
            columns: ["selected_option_id"]
            isOneToOne: false
            referencedRelation: "public_sample_options"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "attempt_answers_selected_option_id_fkey"
            columns: ["selected_option_id"]
            isOneToOne: false
            referencedRelation: "question_options"
            referencedColumns: ["id"]
          },
        ]
      }
      attempts: {
        Row: {
          correct_count: number | null
          created_at: string
          deadline_at: string | null
          exam_id: string | null
          id: string
          marks_per_question: number
          mode: Database["public"]["Enums"]["attempt_mode"]
          negative_marks_per_wrong: number
          option_orders: Json | null
          practice_set_id: string | null
          question_ids: string[]
          rank: number | null
          scope: Json | null
          score: number | null
          skipped_count: number | null
          started_at: string
          status: Database["public"]["Enums"]["attempt_status"]
          submitted_at: string | null
          tab_switch_count: number
          time_taken_seconds: number | null
          title: string | null
          total_marks: number | null
          updated_at: string | null
          user_id: string
          wrong_count: number | null
        }
        Insert: {
          correct_count?: number | null
          created_at?: string
          deadline_at?: string | null
          exam_id?: string | null
          id?: string
          marks_per_question?: number
          mode: Database["public"]["Enums"]["attempt_mode"]
          negative_marks_per_wrong?: number
          option_orders?: Json | null
          practice_set_id?: string | null
          question_ids?: string[]
          rank?: number | null
          scope?: Json | null
          score?: number | null
          skipped_count?: number | null
          started_at?: string
          status?: Database["public"]["Enums"]["attempt_status"]
          submitted_at?: string | null
          tab_switch_count?: number
          time_taken_seconds?: number | null
          title?: string | null
          total_marks?: number | null
          updated_at?: string | null
          user_id: string
          wrong_count?: number | null
        }
        Update: {
          correct_count?: number | null
          created_at?: string
          deadline_at?: string | null
          exam_id?: string | null
          id?: string
          marks_per_question?: number
          mode?: Database["public"]["Enums"]["attempt_mode"]
          negative_marks_per_wrong?: number
          option_orders?: Json | null
          practice_set_id?: string | null
          question_ids?: string[]
          rank?: number | null
          scope?: Json | null
          score?: number | null
          skipped_count?: number | null
          started_at?: string
          status?: Database["public"]["Enums"]["attempt_status"]
          submitted_at?: string | null
          tab_switch_count?: number
          time_taken_seconds?: number | null
          title?: string | null
          total_marks?: number | null
          updated_at?: string | null
          user_id?: string
          wrong_count?: number | null
        }
        Relationships: [
          {
            foreignKeyName: "attempts_exam_id_fkey"
            columns: ["exam_id"]
            isOneToOne: false
            referencedRelation: "exams"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "attempts_exam_id_fkey"
            columns: ["exam_id"]
            isOneToOne: false
            referencedRelation: "exams_with_state"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "attempts_practice_set_id_fkey"
            columns: ["practice_set_id"]
            isOneToOne: false
            referencedRelation: "practice_sets"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "attempts_user_id_fkey"
            columns: ["user_id"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
        ]
      }
      audit_log: {
        Row: {
          action: string
          actor_id: string | null
          after: Json | null
          before: Json | null
          created_at: string
          entity_id: string | null
          entity_type: string | null
          id: string
          ip: string | null
          updated_at: string | null
        }
        Insert: {
          action: string
          actor_id?: string | null
          after?: Json | null
          before?: Json | null
          created_at?: string
          entity_id?: string | null
          entity_type?: string | null
          id?: string
          ip?: string | null
          updated_at?: string | null
        }
        Update: {
          action?: string
          actor_id?: string | null
          after?: Json | null
          before?: Json | null
          created_at?: string
          entity_id?: string | null
          entity_type?: string | null
          id?: string
          ip?: string | null
          updated_at?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "audit_log_actor_id_fkey"
            columns: ["actor_id"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
        ]
      }
      batch_curriculum_items: {
        Row: {
          batch_id: string
          created_at: string
          description: string | null
          exam_id: string | null
          id: string
          position: number
          subject_ids: string[]
          title: string
          updated_at: string | null
        }
        Insert: {
          batch_id: string
          created_at?: string
          description?: string | null
          exam_id?: string | null
          id?: string
          position?: number
          subject_ids?: string[]
          title: string
          updated_at?: string | null
        }
        Update: {
          batch_id?: string
          created_at?: string
          description?: string | null
          exam_id?: string | null
          id?: string
          position?: number
          subject_ids?: string[]
          title?: string
          updated_at?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "batch_curriculum_items_batch_id_fkey"
            columns: ["batch_id"]
            isOneToOne: false
            referencedRelation: "batches"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "batch_curriculum_items_batch_id_fkey"
            columns: ["batch_id"]
            isOneToOne: false
            referencedRelation: "public_batches"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "bci_exam_fk"
            columns: ["exam_id"]
            isOneToOne: false
            referencedRelation: "exams"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "bci_exam_fk"
            columns: ["exam_id"]
            isOneToOne: false
            referencedRelation: "exams_with_state"
            referencedColumns: ["id"]
          },
        ]
      }
      batch_instructors: {
        Row: {
          batch_id: string
          created_at: string
          id: string
          instructor_id: string
          role_label: string | null
          sort_order: number
          updated_at: string | null
        }
        Insert: {
          batch_id: string
          created_at?: string
          id?: string
          instructor_id: string
          role_label?: string | null
          sort_order?: number
          updated_at?: string | null
        }
        Update: {
          batch_id?: string
          created_at?: string
          id?: string
          instructor_id?: string
          role_label?: string | null
          sort_order?: number
          updated_at?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "batch_instructors_batch_id_fkey"
            columns: ["batch_id"]
            isOneToOne: false
            referencedRelation: "batches"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "batch_instructors_batch_id_fkey"
            columns: ["batch_id"]
            isOneToOne: false
            referencedRelation: "public_batches"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "batch_instructors_instructor_id_fkey"
            columns: ["instructor_id"]
            isOneToOne: false
            referencedRelation: "instructors"
            referencedColumns: ["id"]
          },
        ]
      }
      batches: {
        Row: {
          banner_url: string | null
          category_id: string | null
          compare_at_price_bdt: number | null
          created_at: string
          description_html: string | null
          description_json: Json | null
          end_date: string | null
          enrollment_open: boolean
          faq: Json
          highlights: string[]
          id: string
          is_featured: boolean
          og_image_url: string | null
          price_bdt: number
          prizes_html: string | null
          prizes_json: Json | null
          seo_description: string | null
          seo_title: string | null
          slug: string
          sort_order: number
          start_date: string | null
          status: Database["public"]["Enums"]["batch_status"]
          subtitle: string | null
          title_bn: string
          title_en: string | null
          total_exams: number
          updated_at: string | null
          whatsapp_community_url: string | null
        }
        Insert: {
          banner_url?: string | null
          category_id?: string | null
          compare_at_price_bdt?: number | null
          created_at?: string
          description_html?: string | null
          description_json?: Json | null
          end_date?: string | null
          enrollment_open?: boolean
          faq?: Json
          highlights?: string[]
          id?: string
          is_featured?: boolean
          og_image_url?: string | null
          price_bdt?: number
          prizes_html?: string | null
          prizes_json?: Json | null
          seo_description?: string | null
          seo_title?: string | null
          slug: string
          sort_order?: number
          start_date?: string | null
          status?: Database["public"]["Enums"]["batch_status"]
          subtitle?: string | null
          title_bn: string
          title_en?: string | null
          total_exams?: number
          updated_at?: string | null
          whatsapp_community_url?: string | null
        }
        Update: {
          banner_url?: string | null
          category_id?: string | null
          compare_at_price_bdt?: number | null
          created_at?: string
          description_html?: string | null
          description_json?: Json | null
          end_date?: string | null
          enrollment_open?: boolean
          faq?: Json
          highlights?: string[]
          id?: string
          is_featured?: boolean
          og_image_url?: string | null
          price_bdt?: number
          prizes_html?: string | null
          prizes_json?: Json | null
          seo_description?: string | null
          seo_title?: string | null
          slug?: string
          sort_order?: number
          start_date?: string | null
          status?: Database["public"]["Enums"]["batch_status"]
          subtitle?: string | null
          title_bn?: string
          title_en?: string | null
          total_exams?: number
          updated_at?: string | null
          whatsapp_community_url?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "batches_category_id_fkey"
            columns: ["category_id"]
            isOneToOne: false
            referencedRelation: "exam_categories"
            referencedColumns: ["id"]
          },
        ]
      }
      chapters: {
        Row: {
          chapter_number: number | null
          created_at: string
          description_bn: string | null
          icon: string | null
          id: string
          name_bn: string
          name_en: string | null
          seo_description: string | null
          seo_title: string | null
          slug: string
          sort_order: number
          status: Database["public"]["Enums"]["content_status"]
          subject_id: string
          updated_at: string | null
        }
        Insert: {
          chapter_number?: number | null
          created_at?: string
          description_bn?: string | null
          icon?: string | null
          id?: string
          name_bn: string
          name_en?: string | null
          seo_description?: string | null
          seo_title?: string | null
          slug: string
          sort_order?: number
          status?: Database["public"]["Enums"]["content_status"]
          subject_id: string
          updated_at?: string | null
        }
        Update: {
          chapter_number?: number | null
          created_at?: string
          description_bn?: string | null
          icon?: string | null
          id?: string
          name_bn?: string
          name_en?: string | null
          seo_description?: string | null
          seo_title?: string | null
          slug?: string
          sort_order?: number
          status?: Database["public"]["Enums"]["content_status"]
          subject_id?: string
          updated_at?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "chapters_subject_id_fkey"
            columns: ["subject_id"]
            isOneToOne: false
            referencedRelation: "subjects"
            referencedColumns: ["id"]
          },
        ]
      }
      email_outbox: {
        Row: {
          attempts: number
          created_at: string
          dedupe_key: string | null
          id: string
          last_error: string | null
          payload: Json
          send_after: string
          sent_at: string | null
          status: Database["public"]["Enums"]["email_status"]
          template: string
          to_email: string
          updated_at: string | null
        }
        Insert: {
          attempts?: number
          created_at?: string
          dedupe_key?: string | null
          id?: string
          last_error?: string | null
          payload?: Json
          send_after?: string
          sent_at?: string | null
          status?: Database["public"]["Enums"]["email_status"]
          template: string
          to_email: string
          updated_at?: string | null
        }
        Update: {
          attempts?: number
          created_at?: string
          dedupe_key?: string | null
          id?: string
          last_error?: string | null
          payload?: Json
          send_after?: string
          sent_at?: string | null
          status?: Database["public"]["Enums"]["email_status"]
          template?: string
          to_email?: string
          updated_at?: string | null
        }
        Relationships: []
      }
      enrollments: {
        Row: {
          batch_id: string
          created_at: string
          expires_at: string | null
          granted_by: string | null
          id: string
          payment_id: string | null
          revoked_reason: string | null
          source: Database["public"]["Enums"]["grant_source"]
          starts_at: string
          status: Database["public"]["Enums"]["grant_status"]
          updated_at: string | null
          user_id: string
        }
        Insert: {
          batch_id: string
          created_at?: string
          expires_at?: string | null
          granted_by?: string | null
          id?: string
          payment_id?: string | null
          revoked_reason?: string | null
          source?: Database["public"]["Enums"]["grant_source"]
          starts_at?: string
          status?: Database["public"]["Enums"]["grant_status"]
          updated_at?: string | null
          user_id: string
        }
        Update: {
          batch_id?: string
          created_at?: string
          expires_at?: string | null
          granted_by?: string | null
          id?: string
          payment_id?: string | null
          revoked_reason?: string | null
          source?: Database["public"]["Enums"]["grant_source"]
          starts_at?: string
          status?: Database["public"]["Enums"]["grant_status"]
          updated_at?: string | null
          user_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "enrollments_batch_id_fkey"
            columns: ["batch_id"]
            isOneToOne: false
            referencedRelation: "batches"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "enrollments_batch_id_fkey"
            columns: ["batch_id"]
            isOneToOne: false
            referencedRelation: "public_batches"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "enrollments_granted_by_fkey"
            columns: ["granted_by"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "enrollments_payment_id_fkey"
            columns: ["payment_id"]
            isOneToOne: false
            referencedRelation: "payments"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "enrollments_user_id_fkey"
            columns: ["user_id"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
        ]
      }
      exam_categories: {
        Row: {
          created_at: string
          description_bn: string | null
          icon: string | null
          id: string
          name_bn: string
          name_en: string | null
          seo_description: string | null
          seo_title: string | null
          slug: string
          sort_order: number
          status: Database["public"]["Enums"]["content_status"]
          updated_at: string | null
        }
        Insert: {
          created_at?: string
          description_bn?: string | null
          icon?: string | null
          id?: string
          name_bn: string
          name_en?: string | null
          seo_description?: string | null
          seo_title?: string | null
          slug: string
          sort_order?: number
          status?: Database["public"]["Enums"]["content_status"]
          updated_at?: string | null
        }
        Update: {
          created_at?: string
          description_bn?: string | null
          icon?: string | null
          id?: string
          name_bn?: string
          name_en?: string | null
          seo_description?: string | null
          seo_title?: string | null
          slug?: string
          sort_order?: number
          status?: Database["public"]["Enums"]["content_status"]
          updated_at?: string | null
        }
        Relationships: []
      }
      exam_questions: {
        Row: {
          created_at: string
          exam_id: string
          id: string
          marks: number | null
          position: number
          question_id: string
          updated_at: string | null
        }
        Insert: {
          created_at?: string
          exam_id: string
          id?: string
          marks?: number | null
          position?: number
          question_id: string
          updated_at?: string | null
        }
        Update: {
          created_at?: string
          exam_id?: string
          id?: string
          marks?: number | null
          position?: number
          question_id?: string
          updated_at?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "exam_questions_exam_id_fkey"
            columns: ["exam_id"]
            isOneToOne: false
            referencedRelation: "exams"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "exam_questions_exam_id_fkey"
            columns: ["exam_id"]
            isOneToOne: false
            referencedRelation: "exams_with_state"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "exam_questions_question_id_fkey"
            columns: ["question_id"]
            isOneToOne: false
            referencedRelation: "public_sample_questions"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "exam_questions_question_id_fkey"
            columns: ["question_id"]
            isOneToOne: false
            referencedRelation: "questions"
            referencedColumns: ["id"]
          },
        ]
      }
      exams: {
        Row: {
          allow_late_start: boolean
          available_as_practice_after_results: boolean
          batch_id: string
          created_at: string
          created_by: string | null
          description_html: string | null
          description_json: Json | null
          duration_minutes: number
          ends_at: string
          id: string
          instructions_html: string | null
          instructions_json: Json | null
          marks_per_question: number
          negative_marks_per_wrong: number
          pass_marks: number | null
          results_published_at: string | null
          shuffle_options: boolean
          shuffle_questions: boolean
          slug: string
          starts_at: string
          status: Database["public"]["Enums"]["exam_status"]
          syllabus_text: string | null
          title: string
          updated_at: string | null
        }
        Insert: {
          allow_late_start?: boolean
          available_as_practice_after_results?: boolean
          batch_id: string
          created_at?: string
          created_by?: string | null
          description_html?: string | null
          description_json?: Json | null
          duration_minutes?: number
          ends_at: string
          id?: string
          instructions_html?: string | null
          instructions_json?: Json | null
          marks_per_question?: number
          negative_marks_per_wrong?: number
          pass_marks?: number | null
          results_published_at?: string | null
          shuffle_options?: boolean
          shuffle_questions?: boolean
          slug: string
          starts_at: string
          status?: Database["public"]["Enums"]["exam_status"]
          syllabus_text?: string | null
          title: string
          updated_at?: string | null
        }
        Update: {
          allow_late_start?: boolean
          available_as_practice_after_results?: boolean
          batch_id?: string
          created_at?: string
          created_by?: string | null
          description_html?: string | null
          description_json?: Json | null
          duration_minutes?: number
          ends_at?: string
          id?: string
          instructions_html?: string | null
          instructions_json?: Json | null
          marks_per_question?: number
          negative_marks_per_wrong?: number
          pass_marks?: number | null
          results_published_at?: string | null
          shuffle_options?: boolean
          shuffle_questions?: boolean
          slug?: string
          starts_at?: string
          status?: Database["public"]["Enums"]["exam_status"]
          syllabus_text?: string | null
          title?: string
          updated_at?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "exams_batch_id_fkey"
            columns: ["batch_id"]
            isOneToOne: false
            referencedRelation: "batches"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "exams_batch_id_fkey"
            columns: ["batch_id"]
            isOneToOne: false
            referencedRelation: "public_batches"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "exams_created_by_fkey"
            columns: ["created_by"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
        ]
      }
      instructors: {
        Row: {
          bio_html: string | null
          bio_json: Json | null
          created_at: string
          designation: string | null
          id: string
          institution: string | null
          is_active: boolean
          name: string
          photo_url: string | null
          slug: string
          updated_at: string | null
        }
        Insert: {
          bio_html?: string | null
          bio_json?: Json | null
          created_at?: string
          designation?: string | null
          id?: string
          institution?: string | null
          is_active?: boolean
          name: string
          photo_url?: string | null
          slug: string
          updated_at?: string | null
        }
        Update: {
          bio_html?: string | null
          bio_json?: Json | null
          created_at?: string
          designation?: string | null
          id?: string
          institution?: string | null
          is_active?: boolean
          name?: string
          photo_url?: string | null
          slug?: string
          updated_at?: string | null
        }
        Relationships: []
      }
      notifications: {
        Row: {
          body: string | null
          created_at: string
          id: string
          link: string | null
          read_at: string | null
          title: string
          type: string
          updated_at: string | null
          user_id: string
        }
        Insert: {
          body?: string | null
          created_at?: string
          id?: string
          link?: string | null
          read_at?: string | null
          title: string
          type: string
          updated_at?: string | null
          user_id: string
        }
        Update: {
          body?: string | null
          created_at?: string
          id?: string
          link?: string | null
          read_at?: string | null
          title?: string
          type?: string
          updated_at?: string | null
          user_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "notifications_user_id_fkey"
            columns: ["user_id"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
        ]
      }
      payments: {
        Row: {
          amount_bdt: number
          created_at: string
          id: string
          method: Database["public"]["Enums"]["payment_method"]
          note: string | null
          paid_at: string
          purchase_request_id: string | null
          recorded_by: string | null
          trx_id: string | null
          updated_at: string | null
          user_id: string
        }
        Insert: {
          amount_bdt: number
          created_at?: string
          id?: string
          method: Database["public"]["Enums"]["payment_method"]
          note?: string | null
          paid_at?: string
          purchase_request_id?: string | null
          recorded_by?: string | null
          trx_id?: string | null
          updated_at?: string | null
          user_id: string
        }
        Update: {
          amount_bdt?: number
          created_at?: string
          id?: string
          method?: Database["public"]["Enums"]["payment_method"]
          note?: string | null
          paid_at?: string
          purchase_request_id?: string | null
          recorded_by?: string | null
          trx_id?: string | null
          updated_at?: string | null
          user_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "payments_pr_fk"
            columns: ["purchase_request_id"]
            isOneToOne: false
            referencedRelation: "purchase_requests"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "payments_recorded_by_fkey"
            columns: ["recorded_by"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "payments_user_id_fkey"
            columns: ["user_id"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
        ]
      }
      plans: {
        Row: {
          created_at: string
          duration_days: number
          id: string
          is_active: boolean
          kind: string
          name_bn: string
          price_bdt: number
          sort_order: number
          updated_at: string | null
        }
        Insert: {
          created_at?: string
          duration_days?: number
          id?: string
          is_active?: boolean
          kind?: string
          name_bn: string
          price_bdt: number
          sort_order?: number
          updated_at?: string | null
        }
        Update: {
          created_at?: string
          duration_days?: number
          id?: string
          is_active?: boolean
          kind?: string
          name_bn?: string
          price_bdt?: number
          sort_order?: number
          updated_at?: string | null
        }
        Relationships: []
      }
      posts: {
        Row: {
          author_id: string | null
          author_name: string | null
          body_html: string | null
          body_json: Json | null
          category: Database["public"]["Enums"]["post_category"]
          cover_url: string | null
          created_at: string
          excerpt: string | null
          id: string
          published_at: string | null
          related_batch_ids: string[]
          related_subject_ids: string[]
          seo_description: string | null
          seo_title: string | null
          slug: string
          status: Database["public"]["Enums"]["post_status"]
          tags: string[]
          title: string
          updated_at: string | null
        }
        Insert: {
          author_id?: string | null
          author_name?: string | null
          body_html?: string | null
          body_json?: Json | null
          category?: Database["public"]["Enums"]["post_category"]
          cover_url?: string | null
          created_at?: string
          excerpt?: string | null
          id?: string
          published_at?: string | null
          related_batch_ids?: string[]
          related_subject_ids?: string[]
          seo_description?: string | null
          seo_title?: string | null
          slug: string
          status?: Database["public"]["Enums"]["post_status"]
          tags?: string[]
          title: string
          updated_at?: string | null
        }
        Update: {
          author_id?: string | null
          author_name?: string | null
          body_html?: string | null
          body_json?: Json | null
          category?: Database["public"]["Enums"]["post_category"]
          cover_url?: string | null
          created_at?: string
          excerpt?: string | null
          id?: string
          published_at?: string | null
          related_batch_ids?: string[]
          related_subject_ids?: string[]
          seo_description?: string | null
          seo_title?: string | null
          slug?: string
          status?: Database["public"]["Enums"]["post_status"]
          tags?: string[]
          title?: string
          updated_at?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "posts_author_id_fkey"
            columns: ["author_id"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
        ]
      }
      practice_set_questions: {
        Row: {
          created_at: string
          id: string
          position: number
          practice_set_id: string
          question_id: string
          updated_at: string | null
        }
        Insert: {
          created_at?: string
          id?: string
          position?: number
          practice_set_id: string
          question_id: string
          updated_at?: string | null
        }
        Update: {
          created_at?: string
          id?: string
          position?: number
          practice_set_id?: string
          question_id?: string
          updated_at?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "practice_set_questions_practice_set_id_fkey"
            columns: ["practice_set_id"]
            isOneToOne: false
            referencedRelation: "practice_sets"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "practice_set_questions_question_id_fkey"
            columns: ["question_id"]
            isOneToOne: false
            referencedRelation: "public_sample_questions"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "practice_set_questions_question_id_fkey"
            columns: ["question_id"]
            isOneToOne: false
            referencedRelation: "questions"
            referencedColumns: ["id"]
          },
        ]
      }
      practice_sets: {
        Row: {
          access: Database["public"]["Enums"]["practice_access"]
          batch_id: string | null
          chapter_id: string | null
          created_at: string
          duration_minutes: number | null
          id: string
          kind: Database["public"]["Enums"]["practice_kind"]
          negative_marks_per_wrong: number
          question_count: number | null
          selection: Database["public"]["Enums"]["practice_selection"]
          seo_description: string | null
          seo_title: string | null
          slug: string
          status: Database["public"]["Enums"]["practice_status"]
          subject_id: string | null
          title: string
          topic_id: string | null
          updated_at: string | null
        }
        Insert: {
          access?: Database["public"]["Enums"]["practice_access"]
          batch_id?: string | null
          chapter_id?: string | null
          created_at?: string
          duration_minutes?: number | null
          id?: string
          kind?: Database["public"]["Enums"]["practice_kind"]
          negative_marks_per_wrong?: number
          question_count?: number | null
          selection?: Database["public"]["Enums"]["practice_selection"]
          seo_description?: string | null
          seo_title?: string | null
          slug: string
          status?: Database["public"]["Enums"]["practice_status"]
          subject_id?: string | null
          title: string
          topic_id?: string | null
          updated_at?: string | null
        }
        Update: {
          access?: Database["public"]["Enums"]["practice_access"]
          batch_id?: string | null
          chapter_id?: string | null
          created_at?: string
          duration_minutes?: number | null
          id?: string
          kind?: Database["public"]["Enums"]["practice_kind"]
          negative_marks_per_wrong?: number
          question_count?: number | null
          selection?: Database["public"]["Enums"]["practice_selection"]
          seo_description?: string | null
          seo_title?: string | null
          slug?: string
          status?: Database["public"]["Enums"]["practice_status"]
          subject_id?: string | null
          title?: string
          topic_id?: string | null
          updated_at?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "practice_sets_batch_id_fkey"
            columns: ["batch_id"]
            isOneToOne: false
            referencedRelation: "batches"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "practice_sets_batch_id_fkey"
            columns: ["batch_id"]
            isOneToOne: false
            referencedRelation: "public_batches"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "practice_sets_chapter_id_fkey"
            columns: ["chapter_id"]
            isOneToOne: false
            referencedRelation: "chapters"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "practice_sets_subject_id_fkey"
            columns: ["subject_id"]
            isOneToOne: false
            referencedRelation: "subjects"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "practice_sets_topic_id_fkey"
            columns: ["topic_id"]
            isOneToOne: false
            referencedRelation: "topics"
            referencedColumns: ["id"]
          },
        ]
      }
      prep_hubs: {
        Row: {
          batch_ids: string[]
          created_at: string
          exam_pattern: Json | null
          faq: Json
          id: string
          intro_html: string | null
          intro_json: Json | null
          post_ids: string[]
          practice_set_ids: string[]
          seo_description: string | null
          seo_title: string | null
          slug: string
          status: Database["public"]["Enums"]["content_status"]
          title: string
          updated_at: string | null
        }
        Insert: {
          batch_ids?: string[]
          created_at?: string
          exam_pattern?: Json | null
          faq?: Json
          id?: string
          intro_html?: string | null
          intro_json?: Json | null
          post_ids?: string[]
          practice_set_ids?: string[]
          seo_description?: string | null
          seo_title?: string | null
          slug: string
          status?: Database["public"]["Enums"]["content_status"]
          title: string
          updated_at?: string | null
        }
        Update: {
          batch_ids?: string[]
          created_at?: string
          exam_pattern?: Json | null
          faq?: Json
          id?: string
          intro_html?: string | null
          intro_json?: Json | null
          post_ids?: string[]
          practice_set_ids?: string[]
          seo_description?: string | null
          seo_title?: string | null
          slug?: string
          status?: Database["public"]["Enums"]["content_status"]
          title?: string
          updated_at?: string | null
        }
        Relationships: []
      }
      profiles: {
        Row: {
          admin_note: string | null
          avatar_url: string | null
          created_at: string
          display_name: string | null
          district: string | null
          full_name: string | null
          hsc_batch: number | null
          id: string
          institution: string | null
          last_seen_at: string | null
          phone: string | null
          role: Database["public"]["Enums"]["user_role"]
          show_on_leaderboard: boolean
          ssc_batch: number | null
          updated_at: string | null
          whatsapp: string | null
        }
        Insert: {
          admin_note?: string | null
          avatar_url?: string | null
          created_at?: string
          display_name?: string | null
          district?: string | null
          full_name?: string | null
          hsc_batch?: number | null
          id: string
          institution?: string | null
          last_seen_at?: string | null
          phone?: string | null
          role?: Database["public"]["Enums"]["user_role"]
          show_on_leaderboard?: boolean
          ssc_batch?: number | null
          updated_at?: string | null
          whatsapp?: string | null
        }
        Update: {
          admin_note?: string | null
          avatar_url?: string | null
          created_at?: string
          display_name?: string | null
          district?: string | null
          full_name?: string | null
          hsc_batch?: number | null
          id?: string
          institution?: string | null
          last_seen_at?: string | null
          phone?: string | null
          role?: Database["public"]["Enums"]["user_role"]
          show_on_leaderboard?: boolean
          ssc_batch?: number | null
          updated_at?: string | null
          whatsapp?: string | null
        }
        Relationships: []
      }
      purchase_requests: {
        Row: {
          admin_note: string | null
          batch_id: string | null
          code: string
          created_at: string
          handled_at: string | null
          handled_by: string | null
          id: string
          item_type: Database["public"]["Enums"]["purchase_item_type"]
          plan_id: string | null
          quoted_price_bdt: number
          status: Database["public"]["Enums"]["purchase_status"]
          updated_at: string | null
          user_bkash_trx_id: string | null
          user_id: string
          user_note: string | null
        }
        Insert: {
          admin_note?: string | null
          batch_id?: string | null
          code: string
          created_at?: string
          handled_at?: string | null
          handled_by?: string | null
          id?: string
          item_type: Database["public"]["Enums"]["purchase_item_type"]
          plan_id?: string | null
          quoted_price_bdt: number
          status?: Database["public"]["Enums"]["purchase_status"]
          updated_at?: string | null
          user_bkash_trx_id?: string | null
          user_id: string
          user_note?: string | null
        }
        Update: {
          admin_note?: string | null
          batch_id?: string | null
          code?: string
          created_at?: string
          handled_at?: string | null
          handled_by?: string | null
          id?: string
          item_type?: Database["public"]["Enums"]["purchase_item_type"]
          plan_id?: string | null
          quoted_price_bdt?: number
          status?: Database["public"]["Enums"]["purchase_status"]
          updated_at?: string | null
          user_bkash_trx_id?: string | null
          user_id?: string
          user_note?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "purchase_requests_batch_id_fkey"
            columns: ["batch_id"]
            isOneToOne: false
            referencedRelation: "batches"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "purchase_requests_batch_id_fkey"
            columns: ["batch_id"]
            isOneToOne: false
            referencedRelation: "public_batches"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "purchase_requests_handled_by_fkey"
            columns: ["handled_by"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "purchase_requests_plan_id_fkey"
            columns: ["plan_id"]
            isOneToOne: false
            referencedRelation: "plans"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "purchase_requests_user_id_fkey"
            columns: ["user_id"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
        ]
      }
      question_options: {
        Row: {
          content_html: string
          content_json: Json | null
          content_text: string
          created_at: string
          id: string
          image_url: string | null
          is_correct: boolean
          position: number
          question_id: string
          updated_at: string | null
        }
        Insert: {
          content_html?: string
          content_json?: Json | null
          content_text?: string
          created_at?: string
          id?: string
          image_url?: string | null
          is_correct?: boolean
          position: number
          question_id: string
          updated_at?: string | null
        }
        Update: {
          content_html?: string
          content_json?: Json | null
          content_text?: string
          created_at?: string
          id?: string
          image_url?: string | null
          is_correct?: boolean
          position?: number
          question_id?: string
          updated_at?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "question_options_question_id_fkey"
            columns: ["question_id"]
            isOneToOne: false
            referencedRelation: "public_sample_questions"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "question_options_question_id_fkey"
            columns: ["question_id"]
            isOneToOne: false
            referencedRelation: "questions"
            referencedColumns: ["id"]
          },
        ]
      }
      questions: {
        Row: {
          chapter_id: string | null
          content_hash: string | null
          created_at: string
          created_by: string | null
          default_marks: number
          deleted_at: string | null
          difficulty: Database["public"]["Enums"]["difficulty"]
          explanation_html: string | null
          explanation_image_urls: string[]
          explanation_json: Json | null
          explanation_text: string | null
          id: string
          is_public_sample: boolean
          review_status: Database["public"]["Enums"]["review_status"]
          seed_key: string | null
          source_kind: Database["public"]["Enums"]["source_kind"]
          source_label: string | null
          source_year: number | null
          stem_html: string
          stem_json: Json | null
          stem_text: string
          subject_id: string
          tags: string[]
          topic_id: string | null
          updated_at: string | null
          updated_by: string | null
        }
        Insert: {
          chapter_id?: string | null
          content_hash?: string | null
          created_at?: string
          created_by?: string | null
          default_marks?: number
          deleted_at?: string | null
          difficulty?: Database["public"]["Enums"]["difficulty"]
          explanation_html?: string | null
          explanation_image_urls?: string[]
          explanation_json?: Json | null
          explanation_text?: string | null
          id?: string
          is_public_sample?: boolean
          review_status?: Database["public"]["Enums"]["review_status"]
          seed_key?: string | null
          source_kind?: Database["public"]["Enums"]["source_kind"]
          source_label?: string | null
          source_year?: number | null
          stem_html?: string
          stem_json?: Json | null
          stem_text?: string
          subject_id: string
          tags?: string[]
          topic_id?: string | null
          updated_at?: string | null
          updated_by?: string | null
        }
        Update: {
          chapter_id?: string | null
          content_hash?: string | null
          created_at?: string
          created_by?: string | null
          default_marks?: number
          deleted_at?: string | null
          difficulty?: Database["public"]["Enums"]["difficulty"]
          explanation_html?: string | null
          explanation_image_urls?: string[]
          explanation_json?: Json | null
          explanation_text?: string | null
          id?: string
          is_public_sample?: boolean
          review_status?: Database["public"]["Enums"]["review_status"]
          seed_key?: string | null
          source_kind?: Database["public"]["Enums"]["source_kind"]
          source_label?: string | null
          source_year?: number | null
          stem_html?: string
          stem_json?: Json | null
          stem_text?: string
          subject_id?: string
          tags?: string[]
          topic_id?: string | null
          updated_at?: string | null
          updated_by?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "questions_chapter_id_fkey"
            columns: ["chapter_id"]
            isOneToOne: false
            referencedRelation: "chapters"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "questions_created_by_fkey"
            columns: ["created_by"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "questions_subject_id_fkey"
            columns: ["subject_id"]
            isOneToOne: false
            referencedRelation: "subjects"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "questions_topic_id_fkey"
            columns: ["topic_id"]
            isOneToOne: false
            referencedRelation: "topics"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "questions_updated_by_fkey"
            columns: ["updated_by"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
        ]
      }
      rate_limits: {
        Row: {
          count: number
          key: string
          window_start: string
        }
        Insert: {
          count?: number
          key: string
          window_start: string
        }
        Update: {
          count?: number
          key?: string
          window_start?: string
        }
        Relationships: []
      }
      site_settings: {
        Row: {
          created_at: string
          key: string
          updated_at: string | null
          value: Json
        }
        Insert: {
          created_at?: string
          key: string
          updated_at?: string | null
          value: Json
        }
        Update: {
          created_at?: string
          key?: string
          updated_at?: string | null
          value?: Json
        }
        Relationships: []
      }
      slug_redirects: {
        Row: {
          created_at: string
          id: string
          new_path: string
          old_path: string
          updated_at: string | null
        }
        Insert: {
          created_at?: string
          id?: string
          new_path: string
          old_path: string
          updated_at?: string | null
        }
        Update: {
          created_at?: string
          id?: string
          new_path?: string
          old_path?: string
          updated_at?: string | null
        }
        Relationships: []
      }
      subjects: {
        Row: {
          created_at: string
          description_bn: string | null
          icon: string | null
          id: string
          level: Database["public"]["Enums"]["subject_level"] | null
          name_bn: string
          name_en: string | null
          seo_description: string | null
          seo_title: string | null
          slug: string
          sort_order: number
          status: Database["public"]["Enums"]["content_status"]
          updated_at: string | null
        }
        Insert: {
          created_at?: string
          description_bn?: string | null
          icon?: string | null
          id?: string
          level?: Database["public"]["Enums"]["subject_level"] | null
          name_bn: string
          name_en?: string | null
          seo_description?: string | null
          seo_title?: string | null
          slug: string
          sort_order?: number
          status?: Database["public"]["Enums"]["content_status"]
          updated_at?: string | null
        }
        Update: {
          created_at?: string
          description_bn?: string | null
          icon?: string | null
          id?: string
          level?: Database["public"]["Enums"]["subject_level"] | null
          name_bn?: string
          name_en?: string | null
          seo_description?: string | null
          seo_title?: string | null
          slug?: string
          sort_order?: number
          status?: Database["public"]["Enums"]["content_status"]
          updated_at?: string | null
        }
        Relationships: []
      }
      subscriptions: {
        Row: {
          created_at: string
          ends_at: string
          granted_by: string | null
          id: string
          payment_id: string | null
          plan_id: string | null
          starts_at: string
          status: Database["public"]["Enums"]["grant_status"]
          updated_at: string | null
          user_id: string
        }
        Insert: {
          created_at?: string
          ends_at: string
          granted_by?: string | null
          id?: string
          payment_id?: string | null
          plan_id?: string | null
          starts_at?: string
          status?: Database["public"]["Enums"]["grant_status"]
          updated_at?: string | null
          user_id: string
        }
        Update: {
          created_at?: string
          ends_at?: string
          granted_by?: string | null
          id?: string
          payment_id?: string | null
          plan_id?: string | null
          starts_at?: string
          status?: Database["public"]["Enums"]["grant_status"]
          updated_at?: string | null
          user_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "subscriptions_granted_by_fkey"
            columns: ["granted_by"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "subscriptions_payment_id_fkey"
            columns: ["payment_id"]
            isOneToOne: false
            referencedRelation: "payments"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "subscriptions_plan_id_fkey"
            columns: ["plan_id"]
            isOneToOne: false
            referencedRelation: "plans"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "subscriptions_user_id_fkey"
            columns: ["user_id"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
        ]
      }
      topic_stats: {
        Row: {
          attempted: number
          chapter_id: string | null
          correct: number
          created_at: string
          id: string
          subject_id: string
          topic_id: string | null
          updated_at: string | null
          user_id: string
        }
        Insert: {
          attempted?: number
          chapter_id?: string | null
          correct?: number
          created_at?: string
          id?: string
          subject_id: string
          topic_id?: string | null
          updated_at?: string | null
          user_id: string
        }
        Update: {
          attempted?: number
          chapter_id?: string | null
          correct?: number
          created_at?: string
          id?: string
          subject_id?: string
          topic_id?: string | null
          updated_at?: string | null
          user_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "topic_stats_chapter_id_fkey"
            columns: ["chapter_id"]
            isOneToOne: false
            referencedRelation: "chapters"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "topic_stats_subject_id_fkey"
            columns: ["subject_id"]
            isOneToOne: false
            referencedRelation: "subjects"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "topic_stats_topic_id_fkey"
            columns: ["topic_id"]
            isOneToOne: false
            referencedRelation: "topics"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "topic_stats_user_id_fkey"
            columns: ["user_id"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
        ]
      }
      topics: {
        Row: {
          chapter_id: string
          created_at: string
          description_bn: string | null
          icon: string | null
          id: string
          name_bn: string
          name_en: string | null
          seo_description: string | null
          seo_title: string | null
          slug: string
          sort_order: number
          status: Database["public"]["Enums"]["content_status"]
          updated_at: string | null
        }
        Insert: {
          chapter_id: string
          created_at?: string
          description_bn?: string | null
          icon?: string | null
          id?: string
          name_bn: string
          name_en?: string | null
          seo_description?: string | null
          seo_title?: string | null
          slug: string
          sort_order?: number
          status?: Database["public"]["Enums"]["content_status"]
          updated_at?: string | null
        }
        Update: {
          chapter_id?: string
          created_at?: string
          description_bn?: string | null
          icon?: string | null
          id?: string
          name_bn?: string
          name_en?: string | null
          seo_description?: string | null
          seo_title?: string | null
          slug?: string
          sort_order?: number
          status?: Database["public"]["Enums"]["content_status"]
          updated_at?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "topics_chapter_id_fkey"
            columns: ["chapter_id"]
            isOneToOne: false
            referencedRelation: "chapters"
            referencedColumns: ["id"]
          },
        ]
      }
      waitlist: {
        Row: {
          created_at: string
          email: string | null
          id: string
          notified_at: string | null
          target_id: string
          target_type: Database["public"]["Enums"]["waitlist_target"]
          updated_at: string | null
          user_id: string | null
        }
        Insert: {
          created_at?: string
          email?: string | null
          id?: string
          notified_at?: string | null
          target_id: string
          target_type: Database["public"]["Enums"]["waitlist_target"]
          updated_at?: string | null
          user_id?: string | null
        }
        Update: {
          created_at?: string
          email?: string | null
          id?: string
          notified_at?: string | null
          target_id?: string
          target_type?: Database["public"]["Enums"]["waitlist_target"]
          updated_at?: string | null
          user_id?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "waitlist_user_id_fkey"
            columns: ["user_id"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
        ]
      }
    }
    Views: {
      exams_with_state: {
        Row: {
          allow_late_start: boolean | null
          available_as_practice_after_results: boolean | null
          batch_id: string | null
          created_at: string | null
          created_by: string | null
          description_html: string | null
          description_json: Json | null
          duration_minutes: number | null
          ends_at: string | null
          id: string | null
          instructions_html: string | null
          instructions_json: Json | null
          marks_per_question: number | null
          negative_marks_per_wrong: number | null
          pass_marks: number | null
          question_count: number | null
          results_published_at: string | null
          shuffle_options: boolean | null
          shuffle_questions: boolean | null
          slug: string | null
          starts_at: string | null
          state: string | null
          status: Database["public"]["Enums"]["exam_status"] | null
          syllabus_text: string | null
          title: string | null
          updated_at: string | null
        }
        Insert: {
          allow_late_start?: boolean | null
          available_as_practice_after_results?: boolean | null
          batch_id?: string | null
          created_at?: string | null
          created_by?: string | null
          description_html?: string | null
          description_json?: Json | null
          duration_minutes?: number | null
          ends_at?: string | null
          id?: string | null
          instructions_html?: string | null
          instructions_json?: Json | null
          marks_per_question?: number | null
          negative_marks_per_wrong?: number | null
          pass_marks?: number | null
          question_count?: never
          results_published_at?: string | null
          shuffle_options?: boolean | null
          shuffle_questions?: boolean | null
          slug?: string | null
          starts_at?: string | null
          state?: never
          status?: Database["public"]["Enums"]["exam_status"] | null
          syllabus_text?: string | null
          title?: string | null
          updated_at?: string | null
        }
        Update: {
          allow_late_start?: boolean | null
          available_as_practice_after_results?: boolean | null
          batch_id?: string | null
          created_at?: string | null
          created_by?: string | null
          description_html?: string | null
          description_json?: Json | null
          duration_minutes?: number | null
          ends_at?: string | null
          id?: string | null
          instructions_html?: string | null
          instructions_json?: Json | null
          marks_per_question?: number | null
          negative_marks_per_wrong?: number | null
          pass_marks?: number | null
          question_count?: never
          results_published_at?: string | null
          shuffle_options?: boolean | null
          shuffle_questions?: boolean | null
          slug?: string | null
          starts_at?: string | null
          state?: never
          status?: Database["public"]["Enums"]["exam_status"] | null
          syllabus_text?: string | null
          title?: string | null
          updated_at?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "exams_batch_id_fkey"
            columns: ["batch_id"]
            isOneToOne: false
            referencedRelation: "batches"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "exams_batch_id_fkey"
            columns: ["batch_id"]
            isOneToOne: false
            referencedRelation: "public_batches"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "exams_created_by_fkey"
            columns: ["created_by"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
        ]
      }
      public_batches: {
        Row: {
          banner_url: string | null
          category_id: string | null
          compare_at_price_bdt: number | null
          created_at: string | null
          description_html: string | null
          end_date: string | null
          enrollment_open: boolean | null
          faq: Json | null
          highlights: string[] | null
          id: string | null
          is_featured: boolean | null
          og_image_url: string | null
          price_bdt: number | null
          prizes_html: string | null
          seo_description: string | null
          seo_title: string | null
          slug: string | null
          sort_order: number | null
          start_date: string | null
          status: Database["public"]["Enums"]["batch_status"] | null
          subtitle: string | null
          title_bn: string | null
          title_en: string | null
          total_exams: number | null
          updated_at: string | null
        }
        Insert: {
          banner_url?: string | null
          category_id?: string | null
          compare_at_price_bdt?: number | null
          created_at?: string | null
          description_html?: string | null
          end_date?: string | null
          enrollment_open?: boolean | null
          faq?: Json | null
          highlights?: string[] | null
          id?: string | null
          is_featured?: boolean | null
          og_image_url?: string | null
          price_bdt?: number | null
          prizes_html?: string | null
          seo_description?: string | null
          seo_title?: string | null
          slug?: string | null
          sort_order?: number | null
          start_date?: string | null
          status?: Database["public"]["Enums"]["batch_status"] | null
          subtitle?: string | null
          title_bn?: string | null
          title_en?: string | null
          total_exams?: number | null
          updated_at?: string | null
        }
        Update: {
          banner_url?: string | null
          category_id?: string | null
          compare_at_price_bdt?: number | null
          created_at?: string | null
          description_html?: string | null
          end_date?: string | null
          enrollment_open?: boolean | null
          faq?: Json | null
          highlights?: string[] | null
          id?: string | null
          is_featured?: boolean | null
          og_image_url?: string | null
          price_bdt?: number | null
          prizes_html?: string | null
          seo_description?: string | null
          seo_title?: string | null
          slug?: string | null
          sort_order?: number | null
          start_date?: string | null
          status?: Database["public"]["Enums"]["batch_status"] | null
          subtitle?: string | null
          title_bn?: string | null
          title_en?: string | null
          total_exams?: number | null
          updated_at?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "batches_category_id_fkey"
            columns: ["category_id"]
            isOneToOne: false
            referencedRelation: "exam_categories"
            referencedColumns: ["id"]
          },
        ]
      }
      public_sample_options: {
        Row: {
          content_html: string | null
          content_text: string | null
          id: string | null
          image_url: string | null
          is_correct: boolean | null
          position: number | null
          question_id: string | null
        }
        Relationships: [
          {
            foreignKeyName: "question_options_question_id_fkey"
            columns: ["question_id"]
            isOneToOne: false
            referencedRelation: "public_sample_questions"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "question_options_question_id_fkey"
            columns: ["question_id"]
            isOneToOne: false
            referencedRelation: "questions"
            referencedColumns: ["id"]
          },
        ]
      }
      public_sample_questions: {
        Row: {
          chapter_id: string | null
          created_at: string | null
          difficulty: Database["public"]["Enums"]["difficulty"] | null
          explanation_html: string | null
          explanation_image_urls: string[] | null
          explanation_text: string | null
          id: string | null
          source_kind: Database["public"]["Enums"]["source_kind"] | null
          source_label: string | null
          source_year: number | null
          stem_html: string | null
          stem_text: string | null
          subject_id: string | null
          topic_id: string | null
          updated_at: string | null
        }
        Insert: {
          chapter_id?: string | null
          created_at?: string | null
          difficulty?: Database["public"]["Enums"]["difficulty"] | null
          explanation_html?: string | null
          explanation_image_urls?: string[] | null
          explanation_text?: string | null
          id?: string | null
          source_kind?: Database["public"]["Enums"]["source_kind"] | null
          source_label?: string | null
          source_year?: number | null
          stem_html?: string | null
          stem_text?: string | null
          subject_id?: string | null
          topic_id?: string | null
          updated_at?: string | null
        }
        Update: {
          chapter_id?: string | null
          created_at?: string | null
          difficulty?: Database["public"]["Enums"]["difficulty"] | null
          explanation_html?: string | null
          explanation_image_urls?: string[] | null
          explanation_text?: string | null
          id?: string | null
          source_kind?: Database["public"]["Enums"]["source_kind"] | null
          source_label?: string | null
          source_year?: number | null
          stem_html?: string | null
          stem_text?: string | null
          subject_id?: string | null
          topic_id?: string | null
          updated_at?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "questions_chapter_id_fkey"
            columns: ["chapter_id"]
            isOneToOne: false
            referencedRelation: "chapters"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "questions_subject_id_fkey"
            columns: ["subject_id"]
            isOneToOne: false
            referencedRelation: "subjects"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "questions_topic_id_fkey"
            columns: ["topic_id"]
            isOneToOne: false
            referencedRelation: "topics"
            referencedColumns: ["id"]
          },
        ]
      }
    }
    Functions: {
      _compute_attempt_score: {
        Args: { p_attempt_id: string }
        Returns: undefined
      }
      _grade_attempt: {
        Args: {
          p_attempt_id: string
          p_status: Database["public"]["Enums"]["attempt_status"]
          p_submitted_at?: string
        }
        Returns: undefined
      }
      _rank_exam: { Args: { p_exam_id: string }; Returns: undefined }
      _record_payment: {
        Args: {
          p_amount: number
          p_method: Database["public"]["Enums"]["payment_method"]
          p_note: string
          p_paid_at: string
          p_request: string
          p_trx: string
          p_user: string
        }
        Returns: string
      }
      admin_attempt_sheet: { Args: { p_attempt_id: string }; Returns: Json }
      admin_batch_students: {
        Args: { p_batch_id: string }
        Returns: {
          email: string
          enrollment_id: string
          expires_at: string
          full_name: string
          institution: string
          phone: string
          source: Database["public"]["Enums"]["grant_source"]
          starts_at: string
          status: Database["public"]["Enums"]["grant_status"]
          user_id: string
        }[]
      }
      admin_bulk_grant: {
        Args: { p_batch_id: string; p_emails: string[] }
        Returns: Json
      }
      admin_bulk_question_action: {
        Args: { p_action: string; p_ids: string[]; p_value?: Json }
        Returns: number
      }
      admin_coverage: {
        Args: never
        Returns: {
          approved: number
          draft: number
          id: string
          level: string
          needs_review: number
          total: number
        }[]
      }
      admin_exam_results: {
        Args: { p_exam_id: string }
        Returns: {
          attempt_id: string
          correct_count: number
          email: string
          full_name: string
          institution: string
          rank: number
          score: number
          skipped_count: number
          started_at: string
          status: Database["public"]["Enums"]["attempt_status"]
          submitted_at: string
          tab_switch_count: number
          time_taken_seconds: number
          total_marks: number
          user_id: string
          wrong_count: number
        }[]
      }
      admin_get_user: { Args: { p_id: string }; Returns: Json }
      admin_list_requests: {
        Args: {
          p_limit?: number
          p_offset?: number
          p_q?: string
          p_status?: string
        }
        Returns: {
          admin_note: string
          code: string
          created_at: string
          email: string
          full_name: string
          handled_at: string
          id: string
          item_name: string
          item_type: Database["public"]["Enums"]["purchase_item_type"]
          phone: string
          price: number
          status: Database["public"]["Enums"]["purchase_status"]
          total: number
          user_bkash_trx_id: string
          user_id: string
          user_note: string
          whatsapp: string
        }[]
      }
      admin_list_users: {
        Args: {
          p_batch?: string
          p_has_sub?: boolean
          p_limit?: number
          p_offset?: number
          p_q?: string
          p_role?: string
        }
        Returns: {
          created_at: string
          email: string
          enrolled_count: number
          full_name: string
          has_sub: boolean
          id: string
          institution: string
          phone: string
          role: Database["public"]["Enums"]["user_role"]
          total: number
        }[]
      }
      admin_update_user: {
        Args: {
          p_admin_note?: string
          p_show_on_leaderboard?: boolean
          p_user_id: string
        }
        Returns: undefined
      }
      audit: {
        Args: {
          p_action: string
          p_after: Json
          p_before: Json
          p_entity: string
          p_type: string
        }
        Returns: undefined
      }
      batch_is_public: { Args: { p_batch_id: string }; Returns: boolean }
      can_take_practice_set: {
        Args: { p_set_id: string; uid: string }
        Returns: boolean
      }
      check_rate_limit: {
        Args: { p_key: string; p_max: number; p_window_seconds: number }
        Returns: boolean
      }
      create_purchase_request: {
        Args: {
          p_batch_id: string
          p_item_type: Database["public"]["Enums"]["purchase_item_type"]
          p_note?: string
          p_plan_id: string
          p_trx?: string
        }
        Returns: Json
      }
      current_role_name: {
        Args: never
        Returns: Database["public"]["Enums"]["user_role"]
      }
      expire_grants: { Args: never; Returns: undefined }
      finalize_expired_attempts: { Args: never; Returns: number }
      fulfill_purchase_request: {
        Args: {
          p_amount: number
          p_expires_at?: string
          p_method: Database["public"]["Enums"]["payment_method"]
          p_note?: string
          p_paid_at?: string
          p_request_id: string
          p_trx_id: string
        }
        Returns: string
      }
      get_admin_kpis: { Args: never; Returns: Json }
      get_attempt_questions: { Args: { p_attempt_id: string }; Returns: Json }
      get_attempt_result: { Args: { p_attempt_id: string }; Returns: Json }
      get_batch_member_info: { Args: { p_batch_id: string }; Returns: Json }
      get_exam_report: { Args: { p_exam_id: string }; Returns: Json }
      get_leaderboard: {
        Args: { p_id?: string; p_limit?: number; p_scope: string }
        Returns: {
          display_name: string
          extra: number
          institution: string
          is_me: boolean
          rank: number
          score: number
        }[]
      }
      get_my_attempts: { Args: { p_limit?: number }; Returns: Json }
      get_my_exam_attempts: { Args: { p_batch_id: string }; Returns: Json }
      get_my_topic_weakness: {
        Args: { p_limit?: number }
        Returns: {
          attempted: number
          chapter_id: string
          chapter_slug: string
          correct: number
          subject_id: string
          subject_slug: string
          topic_id: string
          topic_name: string
          topic_slug: string
        }[]
      }
      get_practice_set_counts: {
        Args: never
        Returns: {
          id: string
          total: number
        }[]
      }
      get_public_stats: { Args: never; Returns: Json }
      get_question_counts: {
        Args: never
        Returns: {
          id: string
          level: string
          public_samples: number
          total: number
        }[]
      }
      get_setting: { Args: { p_key: string }; Returns: Json }
      get_waitlist_demand: {
        Args: never
        Returns: {
          pending: number
          target_id: string
          target_type: Database["public"]["Enums"]["waitlist_target"]
          total: number
        }[]
      }
      grant_enrollment: {
        Args: {
          p_amount?: number
          p_batch_id: string
          p_expires_at?: string
          p_method?: Database["public"]["Enums"]["payment_method"]
          p_note?: string
          p_paid_at?: string
          p_request_id?: string
          p_trx_id?: string
          p_user_id: string
        }
        Returns: string
      }
      grant_subscription: {
        Args: {
          p_amount?: number
          p_days?: number
          p_method?: Database["public"]["Enums"]["payment_method"]
          p_note?: string
          p_paid_at?: string
          p_plan_id: string
          p_request_id?: string
          p_trx_id?: string
          p_user_id: string
        }
        Returns: string
      }
      has_active_subscription: { Args: { uid: string }; Returns: boolean }
      has_batch_access: {
        Args: { p_batch_id: string; uid: string }
        Returns: boolean
      }
      is_admin: { Args: never; Returns: boolean }
      is_staff: { Args: never; Returns: boolean }
      is_super_admin: { Args: never; Returns: boolean }
      log_audit: {
        Args: {
          p_action: string
          p_after?: Json
          p_before?: Json
          p_entity: string
          p_type: string
        }
        Returns: undefined
      }
      notify_user: {
        Args: {
          p_body: string
          p_link: string
          p_title: string
          p_type: string
          p_user: string
        }
        Returns: undefined
      }
      notify_waitlist: {
        Args: {
          p_link: string
          p_target_id: string
          p_target_type: Database["public"]["Enums"]["waitlist_target"]
          p_title: string
        }
        Returns: number
      }
      publish_exam_results: {
        Args: { p_exam_id: string; p_force?: boolean }
        Returns: Json
      }
      question_servable: {
        Args: { rs: Database["public"]["Enums"]["review_status"] }
        Returns: boolean
      }
      queue_email: {
        Args: {
          p_dedupe?: string
          p_payload: Json
          p_send_after?: string
          p_template: string
          p_to: string
        }
        Returns: undefined
      }
      queue_exam_reminders: { Args: never; Returns: undefined }
      record_tab_switch: {
        Args: { p_attempt_id: string; p_count: number }
        Returns: undefined
      }
      regrade_question: { Args: { p_question_id: string }; Returns: number }
      revoke_enrollment: {
        Args: { p_id: string; p_reason?: string }
        Returns: undefined
      }
      revoke_subscription: {
        Args: { p_id: string; p_reason?: string }
        Returns: undefined
      }
      save_answer: {
        Args: {
          p_attempt_id: string
          p_marked?: boolean
          p_option_id: string
          p_question_id: string
        }
        Returns: undefined
      }
      save_question: { Args: { p: Json }; Returns: Json }
      schedule_email_cron: {
        Args: { p_secret: string; p_url: string }
        Returns: undefined
      }
      search_catalog: { Args: { p_limit?: number; p_q: string }; Returns: Json }
      server_now: { Args: never; Returns: string }
      set_request_status: {
        Args: {
          p_note?: string
          p_request_id: string
          p_status: Database["public"]["Enums"]["purchase_status"]
        }
        Returns: undefined
      }
      set_user_role: {
        Args: {
          p_role: Database["public"]["Enums"]["user_role"]
          p_user_id: string
        }
        Returns: undefined
      }
      start_attempt: {
        Args: { p_exam_id?: string; p_practice_set_id?: string; p_scope?: Json }
        Returns: string
      }
      start_exam_practice: { Args: { p_exam_id: string }; Returns: string }
      submit_attempt: { Args: { p_attempt_id: string }; Returns: Json }
      unpublish_exam_results: {
        Args: { p_exam_id: string }
        Returns: undefined
      }
    }
    Enums: {
      attempt_mode: "exam" | "practice" | "custom"
      attempt_status: "in_progress" | "submitted" | "auto_submitted" | "voided"
      batch_status: "draft" | "coming_soon" | "published" | "archived"
      content_status: "active" | "coming_soon" | "hidden"
      difficulty: "easy" | "medium" | "hard"
      email_status: "queued" | "sending" | "sent" | "failed"
      exam_status:
        | "draft"
        | "scheduled"
        | "live"
        | "ended"
        | "results_published"
        | "cancelled"
      grant_source: "manual" | "complimentary" | "gateway"
      grant_status: "active" | "revoked" | "expired"
      payment_method:
        | "bkash_manual"
        | "nagad_manual"
        | "cash"
        | "other"
        | "bkash_pgw"
        | "sslcommerz"
      post_category: "guide" | "news" | "tips" | "circular"
      post_status: "draft" | "published" | "archived"
      practice_access: "free" | "batch" | "subscription"
      practice_kind:
        | "batch_practice"
        | "topic"
        | "chapter"
        | "subject"
        | "mixed"
        | "past_paper"
      practice_selection: "fixed" | "random_from_scope"
      practice_status: "draft" | "coming_soon" | "published" | "hidden"
      purchase_item_type: "batch" | "plan"
      purchase_status:
        | "pending"
        | "contacted"
        | "paid"
        | "fulfilled"
        | "cancelled"
        | "expired"
      review_status: "draft" | "needs_review" | "approved"
      source_kind: "past_paper" | "original" | "seed_ai"
      subject_level: "ssc" | "hsc" | "admission" | "job" | "general"
      user_role: "student" | "moderator" | "admin" | "super_admin"
      waitlist_target:
        | "batch"
        | "subject"
        | "chapter"
        | "topic"
        | "practice_set"
    }
    CompositeTypes: {
      [_ in never]: never
    }
  }
}

type DatabaseWithoutInternals = Omit<Database, "__InternalSupabase">

type DefaultSchema = DatabaseWithoutInternals[Extract<keyof Database, "public">]

export type Tables<
  DefaultSchemaTableNameOrOptions extends
    | keyof (DefaultSchema["Tables"] & DefaultSchema["Views"])
    | { schema: keyof DatabaseWithoutInternals },
  TableName extends (DefaultSchemaTableNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof (DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"] &
        DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Views"])
    : never) = never,
> = DefaultSchemaTableNameOrOptions extends {
  schema: keyof DatabaseWithoutInternals
}
  ? (DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"] &
      DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Views"])[TableName] extends {
      Row: infer R
    }
    ? R
    : never
  : DefaultSchemaTableNameOrOptions extends keyof (DefaultSchema["Tables"] &
        DefaultSchema["Views"])
    ? (DefaultSchema["Tables"] &
        DefaultSchema["Views"])[DefaultSchemaTableNameOrOptions] extends {
        Row: infer R
      }
      ? R
      : never
    : never

export type TablesInsert<
  DefaultSchemaTableNameOrOptions extends
    | keyof DefaultSchema["Tables"]
    | { schema: keyof DatabaseWithoutInternals },
  TableName extends (DefaultSchemaTableNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"]
    : never) = never,
> = DefaultSchemaTableNameOrOptions extends {
  schema: keyof DatabaseWithoutInternals
}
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
  TableName extends (DefaultSchemaTableNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"]
    : never) = never,
> = DefaultSchemaTableNameOrOptions extends {
  schema: keyof DatabaseWithoutInternals
}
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
  EnumName extends (DefaultSchemaEnumNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof DatabaseWithoutInternals[DefaultSchemaEnumNameOrOptions["schema"]]["Enums"]
    : never) = never,
> = DefaultSchemaEnumNameOrOptions extends {
  schema: keyof DatabaseWithoutInternals
}
  ? DatabaseWithoutInternals[DefaultSchemaEnumNameOrOptions["schema"]]["Enums"][EnumName]
  : DefaultSchemaEnumNameOrOptions extends keyof DefaultSchema["Enums"]
    ? DefaultSchema["Enums"][DefaultSchemaEnumNameOrOptions]
    : never

export type CompositeTypes<
  PublicCompositeTypeNameOrOptions extends
    | keyof DefaultSchema["CompositeTypes"]
    | { schema: keyof DatabaseWithoutInternals },
  CompositeTypeName extends (PublicCompositeTypeNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof DatabaseWithoutInternals[PublicCompositeTypeNameOrOptions["schema"]]["CompositeTypes"]
    : never) = never,
> = PublicCompositeTypeNameOrOptions extends {
  schema: keyof DatabaseWithoutInternals
}
  ? DatabaseWithoutInternals[PublicCompositeTypeNameOrOptions["schema"]]["CompositeTypes"][CompositeTypeName]
  : PublicCompositeTypeNameOrOptions extends keyof DefaultSchema["CompositeTypes"]
    ? DefaultSchema["CompositeTypes"][PublicCompositeTypeNameOrOptions]
    : never

export const Constants = {
  public: {
    Enums: {
      attempt_mode: ["exam", "practice", "custom"],
      attempt_status: ["in_progress", "submitted", "auto_submitted", "voided"],
      batch_status: ["draft", "coming_soon", "published", "archived"],
      content_status: ["active", "coming_soon", "hidden"],
      difficulty: ["easy", "medium", "hard"],
      email_status: ["queued", "sending", "sent", "failed"],
      exam_status: [
        "draft",
        "scheduled",
        "live",
        "ended",
        "results_published",
        "cancelled",
      ],
      grant_source: ["manual", "complimentary", "gateway"],
      grant_status: ["active", "revoked", "expired"],
      payment_method: [
        "bkash_manual",
        "nagad_manual",
        "cash",
        "other",
        "bkash_pgw",
        "sslcommerz",
      ],
      post_category: ["guide", "news", "tips", "circular"],
      post_status: ["draft", "published", "archived"],
      practice_access: ["free", "batch", "subscription"],
      practice_kind: [
        "batch_practice",
        "topic",
        "chapter",
        "subject",
        "mixed",
        "past_paper",
      ],
      practice_selection: ["fixed", "random_from_scope"],
      practice_status: ["draft", "coming_soon", "published", "hidden"],
      purchase_item_type: ["batch", "plan"],
      purchase_status: [
        "pending",
        "contacted",
        "paid",
        "fulfilled",
        "cancelled",
        "expired",
      ],
      review_status: ["draft", "needs_review", "approved"],
      source_kind: ["past_paper", "original", "seed_ai"],
      subject_level: ["ssc", "hsc", "admission", "job", "general"],
      user_role: ["student", "moderator", "admin", "super_admin"],
      waitlist_target: ["batch", "subject", "chapter", "topic", "practice_set"],
    },
  },
} as const
