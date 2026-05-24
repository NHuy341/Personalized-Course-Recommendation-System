import Breadcrumb from "@/components/Common/Breadcrumb";
import { AddCourseForm } from "@/components/Admin/Courses";

const AddCoursePage = () => {
    return (
        <>
            <div className="flex justify-center px-4 bg-gradient-to-r from-[#0F172A] to-[#1E293B]">
                <div className="w-full max-w-2xl">
                    <AddCourseForm />
                </div>
            </div>
        </>
    );
};

export default AddCoursePage;
