import React from 'react';
import { Card } from './ui/card';
import { Droplets, Moon, Apple } from 'lucide-react';

export function DailyTrackers() {
  return (
    <div>
      <h3 className="font-bold text-foreground mb-3 text-sm">Daily Trackers</h3>
      <div className="grid grid-cols-3 gap-3">
        <Card className="p-4 rounded-2xl border-none shadow-sm text-center">
          <Droplets className="w-5 h-5 text-blue-500 mx-auto mb-2" />
          <p className="text-xs text-muted-foreground">Water</p>
          <p className="text-sm font-bold">4/8 cups</p>
        </Card>
        <Card className="p-4 rounded-2xl border-none shadow-sm text-center">
          <Moon className="w-5 h-5 text-indigo-500 mx-auto mb-2" />
          <p className="text-xs text-muted-foreground">Sleep</p>
          <p className="text-sm font-bold">7.5 hrs</p>
        </Card>
        <Card className="p-4 rounded-2xl border-none shadow-sm text-center">
          <Apple className="w-5 h-5 text-green-500 mx-auto mb-2" />
          <p className="text-xs text-muted-foreground">Meals</p>
          <p className="text-sm font-bold">2/3</p>
        </Card>
      </div>
    </div>
  );
}
