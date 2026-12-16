import React, { useState } from 'react';
import { Button } from '@/components/ui/button';
import { medicalPricing } from '@/data/pricingData';
import { Receipt, Plus, Trash2, CheckCircle2 } from 'lucide-react';
import { BillItem } from '@/types';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';

export const BillingModule: React.FC<{ patientId: string, doctorId: string, onGenerateBill: (items: BillItem[], total: number) => void }> = ({ patientId, doctorId, onGenerateBill }) => {
  const [items, setItems] = useState<BillItem[]>([]);
  const [selectedType, setSelectedType] = useState<'consultation' | 'tests' | 'medicines'>('consultation');
  const [selectedItemId, setSelectedItemId] = useState<string>('');

  const handleAddItem = () => {
    if (!selectedItemId) return;
    const categoryArray = medicalPricing[selectedType];
    const found = categoryArray.find(i => i.id === selectedItemId);
    
    if (found) {
      setItems([...items, { id: `item_${Date.now()}`, name: found.name, cost: found.cost, type: selectedType === 'consultation' ? 'consultation' : selectedType === 'tests' ? 'test' : 'medicine' }]);
      setSelectedItemId('');
    }
  };

  const handleRemoveItem = (id: string) => {
    setItems(items.filter(i => i.id !== id));
  };

  const total = items.reduce((acc, curr) => acc + curr.cost, 0);

  return (
    <div className="glass p-4 rounded-xl border border-border space-y-4">
      <div className="flex items-center gap-2 border-b border-border pb-2">
        <Receipt className="w-5 h-5 text-primary" />
        <h3 className="font-semibold text-foreground">Billing Module</h3>
      </div>

      <div className="flex flex-col sm:flex-row gap-3">
        <Select value={selectedType} onValueChange={(val: any) => { setSelectedType(val); setSelectedItemId(''); }}>
          <SelectTrigger className="w-[150px]">
            <SelectValue placeholder="Category" />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="consultation">Consultation</SelectItem>
            <SelectItem value="tests">Tests</SelectItem>
            <SelectItem value="medicines">Medicines</SelectItem>
          </SelectContent>
        </Select>

        <Select value={selectedItemId} onValueChange={setSelectedItemId}>
          <SelectTrigger className="flex-1">
            <SelectValue placeholder={`Select ${selectedType}...`} />
          </SelectTrigger>
          <SelectContent>
            {medicalPricing[selectedType].map((item) => (
              <SelectItem key={item.id} value={item.id}>
                {item.name} - ₹{item.cost}
              </SelectItem>
            ))}
          </SelectContent>
        </Select>

        <Button onClick={handleAddItem} disabled={!selectedItemId} variant="secondary">
          <Plus className="w-4 h-4 mr-1" /> Add
        </Button>
      </div>

      <div className="mt-4 border border-border rounded-lg bg-muted/40 min-h-[150px] p-2">
        {items.length === 0 ? (
          <div className="h-full flex items-center justify-center text-muted-foreground text-sm py-10">
            No items added to the bill yet.
          </div>
        ) : (
          <ul className="space-y-2">
            {items.map((item) => (
              <li key={item.id} className="flex justify-between items-center p-2 bg-card/80 rounded-lg border border-border shadow-sm text-sm">
                <span className="flex-1 font-medium text-foreground">{item.name}</span>
                <span className="text-muted-foreground mr-4 font-mono">₹{item.cost}</span>
                <button onClick={() => handleRemoveItem(item.id)} className="text-destructive/80 hover:text-destructive">
                  <Trash2 className="w-4 h-4" />
                </button>
              </li>
            ))}
          </ul>
        )}
      </div>

      <div className="flex items-center justify-between pt-2">
        <span className="font-bold text-lg text-foreground">Total: <span className="text-primary">₹{total}</span></span>
        <Button onClick={() => onGenerateBill(items, total)} disabled={items.length === 0}>
          <CheckCircle2 className="w-4 h-4 mr-1" /> Generate Bill
        </Button>
      </div>
    </div>
  );
};
