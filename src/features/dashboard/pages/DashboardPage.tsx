import { Avatar, Card, Col, List, Row, Typography } from "antd";
import {
  AssetBasedRisksMatrixChart,
  CurrentComplianceStatusChart,
} from "../components";

const DUMMY_LIST_DATA = [
  {
    title: "SDLC Reviews (Acme community and enterprise)",
    category: "Internal Control Audit",
    dueIn: "2 days",
  },
  {
    title: "IT Security Policy",
    category: "Policy Review",
    dueIn: "6 days",
  },
  {
    title: "Communication Security Policy",
    category: "Policy Review",
    dueIn: "6 days",
  },
  {
    title: "Vulnerability Response Reviews",
    category: "Internal Control Audit",
    dueIn: "1 week, 2 days",
  },
  {
    title: "AWS SaaS Backup Configurations & Restore Test",
    category: "Internal Control Audit",
    dueIn: "1 week, 3 days",
  },
];

export const DashboardPage = () => {
  return (
    <Row gutter={[12, 12]}>
      <Col span={8}>
        <Card
          title="Expired Tasks"
          styles={{ body: { padding: 0, height: 300, overflow: "scroll" } }}
          size="small"
        >
          <List
            dataSource={[]}
            renderItem={(item) => <List.Item>{item}</List.Item>}
          />
        </Card>
      </Col>
      <Col span={8}>
        <Card
          title="Today Tasks"
          styles={{ body: { padding: 0, height: 300, overflow: "scroll" } }}
          size="small"
        >
          <List
            dataSource={DUMMY_LIST_DATA}
            renderItem={(item, index) => (
              <List.Item>
                <List.Item.Meta
                  avatar={
                    <Avatar
                      src={`https://api.dicebear.com/7.x/miniavs/svg?seed=${index}`}
                    />
                  }
                  title={
                    <Typography.Text strong style={{ fontSize: 12 }}>
                      {item.title}
                    </Typography.Text>
                  }
                  description={
                    <Typography.Text style={{ fontSize: 11, color: "#888" }}>
                      {item.category}
                      <br />
                      {item.dueIn}
                    </Typography.Text>
                  }
                />
              </List.Item>
            )}
            size="small"
          />
        </Card>
      </Col>
      <Col span={8}>
        <Card
          title="Future Tasks"
          styles={{ body: { padding: 0, height: 300, overflow: "scroll" } }}
          size="small"
        >
          <List
            dataSource={DUMMY_LIST_DATA}
            renderItem={(item, index) => (
              <List.Item>
                <List.Item.Meta
                  avatar={
                    <Avatar
                      src={`https://api.dicebear.com/7.x/miniavs/svg?seed=${index}`}
                    />
                  }
                  title={
                    <Typography.Text strong style={{ fontSize: 12 }}>
                      {item.title}
                    </Typography.Text>
                  }
                  description={
                    <Typography.Text style={{ fontSize: 11, color: "#888" }}>
                      {item.category}
                      <br />
                      {item.dueIn}
                    </Typography.Text>
                  }
                />
              </List.Item>
            )}
            size="small"
          />
        </Card>
      </Col>
      <Col span={24}>
        <Card size="small" title="Asset Based Risks Matrix">
          <Typography.Text>
            Risks grouped by their threshold classification at the analysis and
            treatment stage.
          </Typography.Text>
          <AssetBasedRisksMatrixChart />
        </Card>
      </Col>
      <Col span={24}>
        <Card size="small" title="Current Compliance Status">
          <Typography.Text>
            This chart shows for each compliance package what is the current
            compliance status. Compliance requirements are treated by the use of
            Controls, Policies, Projects, Exceptions, Risks, Etc and these
            treatment elements have status of their own (Missing Audits, Failed
            Audits, Missing Reviews, Etc). This charts shows the number of
            compliance items that are affected by a treatment option that has a
            non-ok status. The longer the bars are the more issues the package
            has and therefore the less likely to be compliant is.
          </Typography.Text>
          <CurrentComplianceStatusChart />
        </Card>
      </Col>
    </Row>
  );
};
