import { AiService } from './ai.service';
import { IsiFormDto } from './dto/isi-form.dto';
export declare class AiController {
    private readonly aiService;
    constructor(aiService: AiService);
    isiForm(dto: IsiFormDto): Promise<import("./normalize").HasilNormalisasi>;
}
