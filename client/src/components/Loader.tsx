import { Skeleton } from "@mui/material";

export function Loader({ elevated }: { elevated: boolean }) {
    const lightColor = "#1a1e33"
    return (
        <div>
            {elevated ? (
                <div className="space-y-2" >
                    <div className="flex space-x-2">
                        <Skeleton width={40} height={40} variant="circular" animation="pulse" sx={{ bgcolor: '#060917' }}></Skeleton>
                        <Skeleton width="100%" height={40} variant="rounded" animation="pulse" sx={{ bgcolor: '#060917' }}></Skeleton>
                    </div>
                    <Skeleton height={60} variant="rounded" animation="pulse" sx={{ bgcolor: '#060917' }}></Skeleton>
                </div>) : (
                <div className="space-y-2" >
                    <div className="flex space-x-2">
                        <Skeleton width={40} height={40} variant="circular" animation="pulse" sx={{ bgcolor: lightColor }}></Skeleton>
                        <Skeleton width="100%" height={40} variant="rounded" animation="pulse" sx={{ bgcolor: lightColor }}></Skeleton>
                    </div>
                    <Skeleton height={60} variant="rounded" animation="pulse" sx={{ bgcolor: lightColor }}></Skeleton>
                </div>)
            }
        </div>
    );
}