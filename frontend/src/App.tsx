import React, { useState } from "react";
import { AppShell, Title, Box, Grid } from "@mantine/core";
import { Notifications } from "@mantine/notifications";
import WellList from "./components/WellList";
import FileUpload from "./components/FileUpload";
import DrillingDataChart from "./components/DrillingDataChart";
import Chatbot from "./components/Chatbot";
import { Well, UploadResponse } from "./types";

function App() {
  const [selectedWell, setSelectedWell] = useState<Well | null>(null);
  const [refreshTrigger, setRefreshTrigger] = useState(0);

  const handleWellSelect = (well: Well) => {
    setSelectedWell(well);
  };

  const handleUploadSuccess = (data: UploadResponse) => {
    setRefreshTrigger((prev) => prev + 1);
  };

  return (
    <>
      <Notifications />
      <AppShell
        header={{ height: { base: 60, md: 70 } }}
        navbar={{
          width: { base: 280, md: 350 },
          breakpoint: "md",
          collapsed: { mobile: true, desktop: false },
        }}
        padding={{ base: "sm", md: "md" }}
        className="h-screen"
      >
        <AppShell.Header className="bg-white border-b border-gray-200">
          <Box className="h-full flex items-center px-4 md:px-6">
            <Title
              order={2}
              className="text-gray-800 text-lg md:text-xl lg:text-2xl"
            >
              Oil Drilling Dashboard
            </Title>
            {selectedWell && (
              <Box className="ml-auto hidden md:block">
                <Title order={3} className="text-gray-600">
                  {selectedWell.name}
                </Title>
              </Box>
            )}
          </Box>
        </AppShell.Header>

        <AppShell.Navbar className="bg-gray-50">
          <WellList
            selectedWellId={selectedWell?.id}
            onWellSelect={handleWellSelect}
          />
        </AppShell.Navbar>

        <AppShell.Main className="bg-gray-100">
          <Grid gutter={{ base: "sm", md: "md" }}>
            <Grid.Col span={12}>
              <FileUpload onUploadSuccess={handleUploadSuccess} />
            </Grid.Col>

            <Grid.Col span={{ base: 12, md: 8  }}>
              <DrillingDataChart refreshTrigger={refreshTrigger} />
            </Grid.Col>

            <Grid.Col span={{ base: 12, md: 4 }}>
              <Chatbot />
            </Grid.Col>
          </Grid>
        </AppShell.Main>
      </AppShell>
    </>
  );
}

export default App;
