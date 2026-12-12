import { Rating } from '../../components/rating';
import { HeartIcon } from '../../icons/heart';
import { HeartFilledIcon } from '../../icons/heart-filled';

export function CustomIcon() {
  return (
    <Rating
      max={5}
      defaultValue={3}
      aria-label="How much did you like it?"
      icon={<HeartIcon />}
      filledIcon={<HeartFilledIcon />}
      className="[&_[data-slot=rating-fill]]:text-destructive"
    />
  );
}
