import {useForm} from 'react-hook-form';
import {zodResolver} from '@hookform/resolvers/zod';
import {z} from 'zod';
const schema=z.object({email:z.email()});
export function ExampleForm(){const {register,handleSubmit,formState:{errors}}=useForm<z.infer<typeof schema>>({resolver:zodResolver(schema)});return <form onSubmit={handleSubmit(()=>alert('Valid form'))}><label>Email<input {...register('email')}/></label>{errors.email && <p role="alert">{errors.email.message}</p>}<button>Validate</button></form>;}
