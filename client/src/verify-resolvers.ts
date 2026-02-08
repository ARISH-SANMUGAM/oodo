import { zodResolver } from '@hookform/resolvers/zod';
import * as z from 'zod';

const schema = z.object({
    test: z.string(),
});

console.log('Resolvers import works:', !!zodResolver);
