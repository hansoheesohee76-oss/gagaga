-- SQL Schema for E-Exam SMK Prima Unggul

-- 1. Profiles table (links to auth.users)
CREATE TABLE profiles (
    id UUID REFERENCES auth.users ON DELETE CASCADE PRIMARY KEY,
    name TEXT NOT NULL,
    email TEXT NOT NULL,
    role TEXT CHECK (role IN ('admin', 'guru', 'siswa')) NOT NULL,
    class TEXT, -- For students
    created_at TIMESTAMP WITH TIME ZONE DEFAULT TIMEZONE('utc'::text, NOW()) NOT NULL
);

-- 2. Students table (additional info for management)
CREATE TABLE students (
    id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
    nis TEXT UNIQUE NOT NULL,
    name TEXT NOT NULL,
    class TEXT NOT NULL,
    major TEXT CHECK (major IN ('TKJ', 'DKV', 'AK', 'BC', 'MPLB', 'BD')) NOT NULL,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT TIMEZONE('utc'::text, NOW()) NOT NULL
);

-- 3. Subjects table
CREATE TABLE subjects (
    id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
    name TEXT NOT NULL,
    teacher_id UUID REFERENCES profiles(id) ON DELETE SET NULL,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT TIMEZONE('utc'::text, NOW()) NOT NULL
);

-- 4. Question Bank table
CREATE TABLE question_bank (
    id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
    subject_id UUID REFERENCES subjects(id) ON DELETE CASCADE NOT NULL,
    teacher_id UUID REFERENCES profiles(id) ON DELETE CASCADE NOT NULL,
    question TEXT NOT NULL,
    option_a TEXT NOT NULL,
    option_b TEXT NOT NULL,
    option_c TEXT NOT NULL,
    option_d TEXT NOT NULL,
    option_e TEXT NOT NULL,
    correct_answer TEXT CHECK (correct_answer IN ('A', 'B', 'C', 'D', 'E')) NOT NULL,
    score_weight INT DEFAULT 1 NOT NULL,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT TIMEZONE('utc'::text, NOW()) NOT NULL
);

-- 5. Exams table
CREATE TABLE exams (
    id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
    title TEXT NOT NULL,
    subject_id UUID REFERENCES subjects(id) ON DELETE CASCADE NOT NULL,
    class TEXT NOT NULL, -- Target class
    description TEXT,
    duration INT NOT NULL, -- Minutes
    start_at TIMESTAMP WITH TIME ZONE NOT NULL,
    end_at TIMESTAMP WITH TIME ZONE NOT NULL,
    status TEXT CHECK (status IN ('draft', 'publish')) DEFAULT 'draft' NOT NULL,
    created_by UUID REFERENCES profiles(id) ON DELETE CASCADE NOT NULL,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT TIMEZONE('utc'::text, NOW()) NOT NULL
);

-- 6. Exam Questions Junction
CREATE TABLE exam_questions (
    id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
    exam_id UUID REFERENCES exams(id) ON DELETE CASCADE NOT NULL,
    question_id UUID REFERENCES question_bank(id) ON DELETE CASCADE NOT NULL,
    UNIQUE(exam_id, question_id)
);

-- 7. Exam Attempts table
CREATE TABLE exam_attempts (
    id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
    exam_id UUID REFERENCES exams(id) ON DELETE CASCADE NOT NULL,
    student_id UUID REFERENCES profiles(id) ON DELETE CASCADE NOT NULL,
    started_at TIMESTAMP WITH TIME ZONE DEFAULT TIMEZONE('utc'::text, NOW()) NOT NULL,
    finished_at TIMESTAMP WITH TIME ZONE,
    score DECIMAL(5,2) DEFAULT 0,
    status TEXT CHECK (status IN ('ongoing', 'finished')) DEFAULT 'ongoing' NOT NULL,
    UNIQUE(exam_id, student_id)
);

-- 8. Student Answers table
CREATE TABLE student_answers (
    id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
    attempt_id UUID REFERENCES exam_attempts(id) ON DELETE CASCADE NOT NULL,
    question_id UUID REFERENCES question_bank(id) ON DELETE CASCADE NOT NULL,
    selected_answer TEXT CHECK (selected_answer IN ('A', 'B', 'C', 'D', 'E')),
    is_correct BOOLEAN DEFAULT FALSE,
    UNIQUE(attempt_id, question_id)
);

-- Enabling Row Level Security (RLS)
ALTER TABLE profiles ENABLE ROW LEVEL SECURITY;
ALTER TABLE students ENABLE ROW LEVEL SECURITY;
ALTER TABLE subjects ENABLE ROW LEVEL SECURITY;
ALTER TABLE question_bank ENABLE ROW LEVEL SECURITY;
ALTER TABLE exams ENABLE ROW LEVEL SECURITY;
ALTER TABLE exam_questions ENABLE ROW LEVEL SECURITY;
ALTER TABLE exam_attempts ENABLE ROW LEVEL SECURITY;
ALTER TABLE student_answers ENABLE ROW LEVEL SECURITY;

-- 1. Profiles Policies
CREATE POLICY "Public profiles are viewable by authenticated users" ON profiles
    FOR SELECT USING (auth.role() = 'authenticated');

CREATE POLICY "Users can update own profile" ON profiles
    FOR UPDATE USING (auth.uid() = id);

CREATE POLICY "Admin can manage all profiles" ON profiles
    FOR ALL USING (
        EXISTS (SELECT 1 FROM profiles WHERE id = auth.uid() AND role = 'admin')
    );

-- 2. Students Policies
CREATE POLICY "Admin can manage students" ON students
    FOR ALL USING (
        EXISTS (SELECT 1 FROM profiles WHERE id = auth.uid() AND role = 'admin')
    );

CREATE POLICY "Teachers can view students" ON students
    FOR SELECT USING (
        EXISTS (SELECT 1 FROM profiles WHERE id = auth.uid() AND role = 'guru')
    );

-- 3. Subjects Policies
CREATE POLICY "Authentiated users can view subjects" ON subjects
    FOR SELECT USING (auth.role() = 'authenticated');

CREATE POLICY "Admin can manage subjects" ON subjects
    FOR ALL USING (
        EXISTS (SELECT 1 FROM profiles WHERE id = auth.uid() AND role = 'admin')
    );

-- 4. Question Bank Policies
CREATE POLICY "Guru can manage their own questions" ON question_bank
    FOR ALL USING (teacher_id = auth.uid() OR EXISTS (SELECT 1 FROM profiles WHERE id = auth.uid() AND role = 'admin'));

CREATE POLICY "Siswa can view questions only during attempts" ON question_bank
    FOR SELECT USING (
        EXISTS (
            SELECT 1 FROM exam_attempts ea 
            JOIN exam_questions eq ON ea.exam_id = eq.exam_id 
            WHERE ea.student_id = auth.uid() AND eq.question_id = question_bank.id AND ea.status = 'ongoing'
        )
    );

-- 5. Exams Policies
CREATE POLICY "Authenticated users can view published exams" ON exams
    FOR SELECT USING (status = 'publish' OR created_by = auth.uid() OR EXISTS (SELECT 1 FROM profiles WHERE id = auth.uid() AND role = 'admin'));

CREATE POLICY "Guru can manage their own exams" ON exams
    FOR ALL USING (created_by = auth.uid() OR EXISTS (SELECT 1 FROM profiles WHERE id = auth.uid() AND role = 'admin'));

-- 6. Exam Questions Policies
CREATE POLICY "Viewable by authenticated users" ON exam_questions
    FOR SELECT USING (auth.role() = 'authenticated');

CREATE POLICY "Managed by exam creator" ON exam_questions
    FOR ALL USING (
        EXISTS (SELECT 1 FROM exams WHERE id = exam_id AND (created_by = auth.uid() OR EXISTS (SELECT 1 FROM profiles WHERE id = auth.uid() AND role = 'admin')))
    );

-- 7. Exam Attempts Policies
CREATE POLICY "Students can manage own attempts" ON exam_attempts
    FOR ALL USING (student_id = auth.uid());

CREATE POLICY "Teachers can view results for their exams" ON exam_attempts
    FOR SELECT USING (
        EXISTS (SELECT 1 FROM exams WHERE id = exam_id AND created_by = auth.uid()) OR 
        EXISTS (SELECT 1 FROM profiles WHERE id = auth.uid() AND role = 'admin')
    );

-- 8. Student Answers Policies
CREATE POLICY "Students can manage own answers" ON student_answers
    FOR ALL USING (
        EXISTS (SELECT 1 FROM exam_attempts WHERE id = attempt_id AND student_id = auth.uid())
    );

CREATE POLICY "Teachers can view answers for their exams" ON student_answers
    FOR SELECT USING (
        EXISTS (
            SELECT 1 FROM exam_attempts ea 
            JOIN exams e ON ea.exam_id = e.id 
            WHERE ea.id = attempt_id AND (e.created_by = auth.uid() OR EXISTS (SELECT 1 FROM profiles WHERE id = auth.uid() AND role = 'admin'))
        )
    );

-- Trigger to set the first user as Admin
CREATE OR REPLACE FUNCTION public.handle_new_user()
RETURNS TRIGGER AS $$
DECLARE
    role_count INT;
BEGIN
    SELECT COUNT(*) INTO role_count FROM profiles;
    
    INSERT INTO public.profiles (id, name, email, role)
    VALUES (
        NEW.id,
        COALESCE(NEW.raw_user_meta_data->>'name', NEW.email),
        NEW.email,
        CASE WHEN role_count = 0 THEN 'admin' ELSE 'siswa' END
    );
    RETURN NEW;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

CREATE TRIGGER on_auth_user_created
    AFTER INSERT ON auth.users
    FOR EACH ROW EXECUTE PROCEDURE public.handle_new_user();
