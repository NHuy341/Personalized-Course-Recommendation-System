import Breadcrumb from "@/components/Common/Breadcrumb";
import ChangePasswordForm from "@/components/Auth/ChangePassword";

const ChangePasswordPage = () => {
    return (
        <>
            <Breadcrumb pageName="Change Password" />
            <div className="flex justify-center py-10 px-4">
                <div className="w-full max-w-md">
                    <ChangePasswordForm />
                </div>
            </div>
        </>
    );
};

export default ChangePasswordPage;
