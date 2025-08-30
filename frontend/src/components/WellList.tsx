import React, { useState, useEffect } from 'react';
import { Box, Card, Text, Stack, ScrollArea, Title } from '@mantine/core';
import { Well } from '../types';
import { wellService } from '../services/api';

interface WellListProps {
  selectedWellId?: string;
  onWellSelect: (well: Well) => void;
}

const WellList: React.FC<WellListProps> = ({ selectedWellId, onWellSelect }) => {
  const [wells, setWells] = useState<Well[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchWells = async () => {
      try {
        const wellsData = await wellService.getAllWells();
        setWells(wellsData);
      } catch (error) {
        console.error('Error fetching wells:', error);
      } finally {
        setLoading(false);
      }
    };

    fetchWells();
  }, []);

  // Removed getStatusColor function as it's no longer needed

  if (loading) {
    return (
      <Box p="md">
        <Text>Loading wells...</Text>
      </Box>
    );
  }

  return (
    <Box className="w-full h-full bg-gray-50 border-r border-gray-200">
      <Box p="md" className="border-b border-gray-200">
        <Title order={3} className="text-gray-800">Wells</Title>
      </Box>
      <ScrollArea className="h-full">
        <Stack gap="sm" p="md">
          {wells.map((well) => (
            <Card
              key={well.id}
              p="md"
              radius="md"
              className={`cursor-pointer transition-all hover:shadow-md ${
                selectedWellId === well.id 
                  ? 'bg-blue-50 border-blue-200 shadow-md' 
                  : 'bg-white hover:bg-gray-50'
              }`}
              onClick={() => onWellSelect(well)}
            >
              <Stack gap="xs">
                <Text fw={600} className="text-gray-800">
                  {well.name}
                </Text>
                <Text size="sm" c="dimmed">
                  Depth: {well.depth.toLocaleString()} ft
                </Text>
              </Stack>
            </Card>
          ))}
        </Stack>
      </ScrollArea>
    </Box>
  );
};

export default WellList;
