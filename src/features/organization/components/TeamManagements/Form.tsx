import { useTranslate } from "@refinedev/core";
import {
  Divider,
  Form,
  FormProps,
  Input,
  Switch,
  Space,
} from "antd";
import { SearchOutlined } from "@ant-design/icons";
import { useState, useMemo } from "react";
import { TEAM_PERMISSION_GROUPS } from "../../constants/team-permissions";
import type { PermissionGroup } from "../../utils/permission-utils";

type TeamManagementFormProps = {
  formProps: FormProps;
};

export const TeamManagementForm = ({ formProps }: TeamManagementFormProps) => {
  const translate = useTranslate();
  const [searchTerm, setSearchTerm] = useState("");

  // Filter permissions based on search term
  const filteredGroups = useMemo(() => {
    if (!searchTerm.trim()) {
      return TEAM_PERMISSION_GROUPS;
    }

    const searchLower = searchTerm.toLowerCase();
    
    return TEAM_PERMISSION_GROUPS.map((group) => {
      const filteredPermissions = group.permissions.filter((permission) => {
        const permissionName = permission.name.toLowerCase();
        const translatedLabel = translate(permission.labelKey).toLowerCase();
        const groupTitle = translate(group.titleKey).toLowerCase();
        
        return (
          permissionName.includes(searchLower) ||
          translatedLabel.includes(searchLower) ||
          groupTitle.includes(searchLower)
        );
      });

      return {
        ...group,
        permissions: filteredPermissions,
      };
    }).filter((group) => group.permissions.length > 0);
  }, [searchTerm, translate]);

  return (
    <Form layout="vertical" {...formProps}>
      <Form.Item
        name="name"
        label={translate("teams_management.create.name")}
        rules={[
          {
            required: true,
            message: translate("teams_management.create.name_required"),
          },
        ]}
      >
        <Input
          placeholder={translate("teams_management.create.name_placeholder")}
        />
      </Form.Item>

      <Divider orientation="left">
        {translate("teams_management.create.team_permissions")}
      </Divider>

      {/* Search Input */}
      <Form.Item label="Search Permissions">
        <Input
          prefix={<SearchOutlined />}
          placeholder="Search permissions..."
          value={searchTerm}
          onChange={(e) => setSearchTerm(e.target.value)}
          allowClear
        />
      </Form.Item>

      {/* Show search results count */}
      {searchTerm && (
        <div style={{ marginBottom: 16, color: '#666', fontSize: '14px' }}>
          Found {filteredGroups.reduce((total, group) => total + group.permissions.length, 0)} permissions
          {filteredGroups.length > 0 && ` in ${filteredGroups.length} categories`}
        </div>
      )}

      {/* Render filtered permission groups */}
      {filteredGroups.length > 0 ? (
        filteredGroups.map((group) => (
          <div key={group.key}>
            <Divider orientation="left">
              {translate(group.titleKey)}
            </Divider>
            
            {group.permissions.map((permission) => (
              <Form.Item
                key={permission.name}
                name={permission.name}
                valuePropName="checked"
                label={translate(permission.labelKey)}
              >
                <Switch />
              </Form.Item>
            ))}
          </div>
        ))
      ) : searchTerm ? (
        <div style={{ 
          textAlign: 'center', 
          padding: '40px 20px', 
          color: '#999',
          fontStyle: 'italic'
        }}>
          No permissions found matching "{searchTerm}"
        </div>
      ) : null}
    </Form>
  );
};