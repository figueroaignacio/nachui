'use client';

import { DatePicker } from '@repo/ui/components/date-picker';

import { defineSolo, flag, range, state } from '../define';
import { SoloFrame } from '../overlay-frame';

export default defineSolo({
  name: 'DatePicker',
  scope: { DatePicker },
  controls: {
    open: state(),
    numberOfMonths: range(1, 2, 1, 1),
    showFooter: flag(),
    closeOnSelect: flag(true),
  },
  render: ({ open, numberOfMonths, showFooter, closeOnSelect }, set) => (
    <SoloFrame className="h-[30rem] w-[44rem] items-start pt-10">
      <div className="w-64">
        <DatePicker
          aria-label="Delivery date"
          placeholder="Select a day"
          open={open}
          onOpenChange={(next) => set('open', next)}
          numberOfMonths={numberOfMonths}
          showFooter={showFooter}
          closeOnSelect={closeOnSelect}
        />
      </div>
    </SoloFrame>
  ),
});
