import { HasilNormalisasi } from './normalize';
export declare class AiService {
    private readonly logger;
    isiForm(teks: string): Promise<HasilNormalisasi>;
}
