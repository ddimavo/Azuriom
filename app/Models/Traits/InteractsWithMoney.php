<?php

namespace Azuriom\Models\Traits;

trait InteractsWithMoney
{
    public function addMoney(float $amount): int
    {
        if ($this->economyPluginEnabled()) {
            return app(\Azuriom\Plugin\NimbusEconomy\Support\EconomyService::class)
                ->addDefaultMoney($this, $amount);
        }

        return $this->increment('money', $amount);
    }

    public function removeMoney(float $amount): int
    {
        if ($this->economyPluginEnabled()) {
            return app(\Azuriom\Plugin\NimbusEconomy\Support\EconomyService::class)
                ->removeDefaultMoney($this, $amount);
        }

        return $this->decrement('money', $amount);
    }

    public function hasMoney(float $amount): bool
    {
        return $this->money >= $amount;
    }

    protected function economyPluginEnabled(): bool
    {
        return class_exists(\Azuriom\Plugin\NimbusEconomy\Support\EconomyService::class)
            && function_exists('plugins')
            && plugins()->isEnabled('nimbus-economy');
    }
}
