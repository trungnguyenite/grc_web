import { EditProfileForm } from "@features-profile/components";
import { useCustom } from "@refinedev/core";
import { PROFILE_RESOURCE } from "@shared-constants";
import { Profile } from "@shared-types";

export const ProfileEditPage = () => {
  const { data, isLoading } = useCustom<Profile>({
    url: `${PROFILE_RESOURCE.name}/`,
    method: "get",
    meta: {
      noOrg: true,
    },
    errorNotification: (error) => ({
      message: error?.message ?? error?.response?.data,
      type: "error",
    }),
  });

  return <EditProfileForm initialValues={data?.data} isFetching={isLoading} />;
};
