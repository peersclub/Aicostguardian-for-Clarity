'use client'

import React, { useState } from 'react'
import { cn } from '@/lib/utils'
import { Checkbox } from '@/components/ui/checkbox'
import { RadioGroup, RadioGroupItem } from '@/components/ui/radio-group'
import { Slider } from '@/components/ui/slider'
import { Textarea } from '@/components/ui/textarea'
import { Switch } from '@/components/ui/switch'
import { Label } from '@/components/ui/label'

interface ShowcaseProps {
  darkMode: boolean
}

export function FormsShowcase({ darkMode }: ShowcaseProps) {
  return (
    <div className="space-y-12">
      <CheckboxShowcase darkMode={darkMode} />
      <RadioShowcase darkMode={darkMode} />
      <SliderShowcase darkMode={darkMode} />
      <TextareaShowcase darkMode={darkMode} />
      <SwitchShowcase darkMode={darkMode} />
    </div>
  )
}

// Checkbox Showcase
function CheckboxShowcase({ darkMode }: ShowcaseProps) {
  const [checked1, setChecked1] = useState(false)
  const [checked2, setChecked2] = useState(true)
  const [checked3, setChecked3] = useState(false)
  const [checked4, setChecked4] = useState(true)
  const [checkboxes, setCheckboxes] = useState({
    option1: true,
    option2: false,
    option3: true,
    option4: false
  })

  return (
    <div className="space-y-6">
      <div>
        <h3 className={cn(
          "text-sm font-semibold mb-3",
          darkMode ? "text-gray-700 dark:text-gray-300" : "text-gray-700"
        )}>
          Checkboxes
        </h3>
        <div className="space-y-4">
          {/* Basic Checkboxes */}
          <div className="space-y-3">
            <div className="flex items-center space-x-2">
              <Checkbox
                id="check1"
                checked={checked1}
                onCheckedChange={(checked) => setChecked1(checked as boolean)}
                className={cn(
                  darkMode
                    ? "border-gray-600 data-[state=checked]:bg-purple-600 data-[state=checked]:border-purple-600"
                    : "border-gray-300 data-[state=checked]:bg-purple-500 data-[state=checked]:border-purple-500"
                )}
              />
              <Label
                htmlFor="check1"
                className={cn(
                  "text-sm cursor-pointer",
                  darkMode ? "text-gray-700 dark:text-gray-300" : "text-gray-700"
                )}
              >
                Unchecked checkbox
              </Label>
            </div>

            <div className="flex items-center space-x-2">
              <Checkbox
                id="check2"
                checked={checked2}
                onCheckedChange={(checked) => setChecked2(checked as boolean)}
                className={cn(
                  darkMode
                    ? "border-gray-600 data-[state=checked]:bg-purple-600 data-[state=checked]:border-purple-600"
                    : "border-gray-300 data-[state=checked]:bg-purple-500 data-[state=checked]:border-purple-500"
                )}
              />
              <Label
                htmlFor="check2"
                className={cn(
                  "text-sm cursor-pointer",
                  darkMode ? "text-gray-700 dark:text-gray-300" : "text-gray-700"
                )}
              >
                Checked checkbox
              </Label>
            </div>

            <div className="flex items-center space-x-2">
              <Checkbox
                id="check3"
                disabled
                className={cn(
                  darkMode
                    ? "border-gray-600"
                    : "border-gray-300"
                )}
              />
              <Label
                htmlFor="check3"
                className={cn(
                  "text-sm opacity-50",
                  darkMode ? "text-gray-700 dark:text-gray-300" : "text-gray-700"
                )}
              >
                Disabled checkbox
              </Label>
            </div>

            <div className="flex items-center space-x-2">
              <Checkbox
                id="check4"
                checked={checked4}
                disabled
                className={cn(
                  darkMode
                    ? "border-gray-600 data-[state=checked]:bg-purple-600"
                    : "border-gray-300 data-[state=checked]:bg-purple-500"
                )}
              />
              <Label
                htmlFor="check4"
                className={cn(
                  "text-sm opacity-50",
                  darkMode ? "text-gray-700 dark:text-gray-300" : "text-gray-700"
                )}
              >
                Disabled & checked
              </Label>
            </div>
          </div>

          {/* Checkbox Group */}
          <div className={cn(
            "p-4 rounded-lg border",
            darkMode ? "bg-gray-800/50 border-gray-200 dark:border-gray-700" : "bg-white border-gray-200"
          )}>
            <h4 className={cn(
              "text-sm font-medium mb-3",
              darkMode ? "text-white" : "text-gray-900"
            )}>
              Select your preferences
            </h4>
            <div className="space-y-2">
              {Object.entries(checkboxes).map(([key, value], index) => (
                <div key={key} className="flex items-center space-x-2">
                  <Checkbox
                    id={key}
                    checked={value}
                    onCheckedChange={(checked) => setCheckboxes({
                      ...checkboxes,
                      [key]: checked as boolean
                    })}
                    className={cn(
                      darkMode
                        ? "border-gray-600 data-[state=checked]:bg-purple-600 data-[state=checked]:border-purple-600"
                        : "border-gray-300 data-[state=checked]:bg-purple-500 data-[state=checked]:border-purple-500"
                    )}
                  />
                  <Label
                    htmlFor={key}
                    className={cn(
                      "text-sm cursor-pointer",
                      darkMode ? "text-gray-700 dark:text-gray-300" : "text-gray-700"
                    )}
                  >
                    Option {index + 1}
                  </Label>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}

// Radio Showcase
function RadioShowcase({ darkMode }: ShowcaseProps) {
  const [value1, setValue1] = useState("option1")
  const [value2, setValue2] = useState("medium")

  return (
    <div className="space-y-6">
      <div>
        <h3 className={cn(
          "text-sm font-semibold mb-3",
          darkMode ? "text-gray-700 dark:text-gray-300" : "text-gray-700"
        )}>
          Radio Groups
        </h3>
        <div className="space-y-6">
          {/* Basic Radio Group */}
          <RadioGroup value={value1} onValueChange={setValue1}>
            <div className="space-y-2">
              <div className="flex items-center space-x-2">
                <RadioGroupItem
                  value="option1"
                  id="r1"
                  className={cn(
                    darkMode
                      ? "border-gray-600 text-purple-600"
                      : "border-gray-300 text-purple-500"
                  )}
                />
                <Label
                  htmlFor="r1"
                  className={cn(
                    "text-sm cursor-pointer",
                    darkMode ? "text-gray-700 dark:text-gray-300" : "text-gray-700"
                  )}
                >
                  Option 1
                </Label>
              </div>
              <div className="flex items-center space-x-2">
                <RadioGroupItem
                  value="option2"
                  id="r2"
                  className={cn(
                    darkMode
                      ? "border-gray-600 text-purple-600"
                      : "border-gray-300 text-purple-500"
                  )}
                />
                <Label
                  htmlFor="r2"
                  className={cn(
                    "text-sm cursor-pointer",
                    darkMode ? "text-gray-700 dark:text-gray-300" : "text-gray-700"
                  )}
                >
                  Option 2
                </Label>
              </div>
              <div className="flex items-center space-x-2">
                <RadioGroupItem
                  value="option3"
                  id="r3"
                  className={cn(
                    darkMode
                      ? "border-gray-600 text-purple-600"
                      : "border-gray-300 text-purple-500"
                  )}
                />
                <Label
                  htmlFor="r3"
                  className={cn(
                    "text-sm cursor-pointer",
                    darkMode ? "text-gray-700 dark:text-gray-300" : "text-gray-700"
                  )}
                >
                  Option 3
                </Label>
              </div>
            </div>
          </RadioGroup>

          {/* Card-style Radio Group */}
          <div className={cn(
            "p-4 rounded-lg border",
            darkMode ? "bg-gray-800/50 border-gray-200 dark:border-gray-700" : "bg-white border-gray-200"
          )}>
            <h4 className={cn(
              "text-sm font-medium mb-3",
              darkMode ? "text-white" : "text-gray-900"
            )}>
              Choose plan size
            </h4>
            <RadioGroup value={value2} onValueChange={setValue2}>
              <div className="space-y-2">
                {['small', 'medium', 'large'].map((size) => (
                  <div
                    key={size}
                    className={cn(
                      "flex items-center space-x-3 p-3 rounded-lg border cursor-pointer transition-colors",
                      value2 === size
                        ? darkMode
                          ? "border-purple-600 bg-purple-900/20"
                          : "border-purple-500 bg-purple-50"
                        : darkMode
                          ? "border-gray-200 dark:border-gray-700 hover:bg-gray-800/50"
                          : "border-gray-200 hover:bg-gray-50"
                    )}
                  >
                    <RadioGroupItem
                      value={size}
                      id={size}
                      className={cn(
                        darkMode
                          ? "border-gray-600 text-purple-600"
                          : "border-gray-300 text-purple-500"
                      )}
                    />
                    <Label
                      htmlFor={size}
                      className={cn(
                        "flex-1 cursor-pointer",
                        darkMode ? "text-gray-700 dark:text-gray-300" : "text-gray-700"
                      )}
                    >
                      <div className="font-medium capitalize">{size}</div>
                      <div className={cn(
                        "text-xs",
                        darkMode ? "text-gray-600 dark:text-gray-400" : "text-gray-500"
                      )}>
                        Perfect for {size} teams
                      </div>
                    </Label>
                  </div>
                ))}
              </div>
            </RadioGroup>
          </div>
        </div>
      </div>
    </div>
  )
}

// Slider Showcase
function SliderShowcase({ darkMode }: ShowcaseProps) {
  const [value1, setValue1] = useState([50])
  const [value2, setValue2] = useState([25, 75])
  const [value3, setValue3] = useState([30])

  return (
    <div className="space-y-6">
      <div>
        <h3 className={cn(
          "text-sm font-semibold mb-3",
          darkMode ? "text-gray-700 dark:text-gray-300" : "text-gray-700"
        )}>
          Sliders
        </h3>
        <div className="space-y-8">
          {/* Single Value Slider */}
          <div className="space-y-3">
            <div className="flex items-center justify-between">
              <Label className={cn(darkMode ? "text-gray-700 dark:text-gray-300" : "text-gray-700")}>
                Volume
              </Label>
              <span className={cn(
                "text-sm font-medium",
                darkMode ? "text-gray-600 dark:text-gray-400" : "text-gray-600"
              )}>
                {value1[0]}%
              </span>
            </div>
            <Slider
              value={value1}
              onValueChange={setValue1}
              max={100}
              step={1}
              className={cn(darkMode ? "[&_[role=slider]]:bg-purple-600" : "")}
            />
          </div>

          {/* Range Slider */}
          <div className="space-y-3">
            <div className="flex items-center justify-between">
              <Label className={cn(darkMode ? "text-gray-700 dark:text-gray-300" : "text-gray-700")}>
                Price Range
              </Label>
              <span className={cn(
                "text-sm font-medium",
                darkMode ? "text-gray-600 dark:text-gray-400" : "text-gray-600"
              )}>
                ${value2[0]} - ${value2[1]}
              </span>
            </div>
            <Slider
              value={value2}
              onValueChange={setValue2}
              max={100}
              step={5}
              className={cn(darkMode ? "[&_[role=slider]]:bg-purple-600" : "")}
            />
          </div>

          {/* Disabled Slider */}
          <div className="space-y-3">
            <div className="flex items-center justify-between">
              <Label className={cn(
                "opacity-50",
                darkMode ? "text-gray-700 dark:text-gray-300" : "text-gray-700"
              )}>
                Disabled
              </Label>
              <span className={cn(
                "text-sm font-medium opacity-50",
                darkMode ? "text-gray-600 dark:text-gray-400" : "text-gray-600"
              )}>
                {value3[0]}%
              </span>
            </div>
            <Slider
              value={value3}
              disabled
              max={100}
              step={1}
            />
          </div>

          {/* Slider with Steps */}
          <div className={cn(
            "p-4 rounded-lg border",
            darkMode ? "bg-gray-800/50 border-gray-200 dark:border-gray-700" : "bg-white border-gray-200"
          )}>
            <div className="flex items-center justify-between mb-3">
              <Label className={cn(darkMode ? "text-white" : "text-gray-900")}>
                API Rate Limit
              </Label>
              <span className={cn(
                "text-sm font-medium",
                darkMode ? "text-purple-400" : "text-purple-600"
              )}>
                {value1[0]} req/min
              </span>
            </div>
            <Slider
              value={value1}
              onValueChange={setValue1}
              max={100}
              step={10}
              className={cn(darkMode ? "[&_[role=slider]]:bg-purple-600" : "")}
            />
            <div className="flex justify-between mt-2">
              <span className={cn(
                "text-xs",
                darkMode ? "text-gray-500" : "text-gray-600 dark:text-gray-400"
              )}>0</span>
              <span className={cn(
                "text-xs",
                darkMode ? "text-gray-500" : "text-gray-600 dark:text-gray-400"
              )}>100</span>
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}

// Textarea Showcase
function TextareaShowcase({ darkMode }: ShowcaseProps) {
  const [text1, setText1] = useState('')
  const [text2, setText2] = useState('This is a textarea with some default content.')
  const maxChars = 500

  return (
    <div className="space-y-6">
      <div>
        <h3 className={cn(
          "text-sm font-semibold mb-3",
          darkMode ? "text-gray-700 dark:text-gray-300" : "text-gray-700"
        )}>
          Textarea
        </h3>
        <div className="space-y-6">
          {/* Basic Textarea */}
          <div className="space-y-2">
            <Label className={cn(darkMode ? "text-gray-700 dark:text-gray-300" : "text-gray-700")}>
              Description
            </Label>
            <Textarea
              placeholder="Enter your description here..."
              value={text1}
              onChange={(e) => setText1(e.target.value)}
              className={cn(
                "resize-none",
                darkMode
                  ? "bg-gray-900 border-gray-200 dark:border-gray-700 text-white placeholder:text-gray-500"
                  : "bg-white border-gray-300 text-gray-900 placeholder:text-gray-400"
              )}
              rows={4}
            />
          </div>

          {/* Textarea with Character Count */}
          <div className="space-y-2">
            <div className="flex items-center justify-between">
              <Label className={cn(darkMode ? "text-gray-700 dark:text-gray-300" : "text-gray-700")}>
                Comments
              </Label>
              <span className={cn(
                "text-xs",
                text2.length > maxChars ? "text-red-500" : darkMode ? "text-gray-600 dark:text-gray-400" : "text-gray-500"
              )}>
                {text2.length}/{maxChars}
              </span>
            </div>
            <Textarea
              placeholder="Share your thoughts..."
              value={text2}
              onChange={(e) => setText2(e.target.value)}
              className={cn(
                "resize-none",
                darkMode
                  ? "bg-gray-900 border-gray-200 dark:border-gray-700 text-white placeholder:text-gray-500"
                  : "bg-white border-gray-300 text-gray-900 placeholder:text-gray-400"
              )}
              rows={6}
            />
          </div>

          {/* Disabled Textarea */}
          <div className="space-y-2">
            <Label className={cn(
              "opacity-50",
              darkMode ? "text-gray-700 dark:text-gray-300" : "text-gray-700"
            )}>
              Disabled
            </Label>
            <Textarea
              placeholder="This textarea is disabled"
              disabled
              className={cn(
                "resize-none",
                darkMode
                  ? "bg-gray-900 border-gray-200 dark:border-gray-700 text-gray-900 dark:text-white"
                  : "bg-white border-gray-300 text-gray-900"
              )}
              rows={3}
            />
          </div>
        </div>
      </div>
    </div>
  )
}

// Switch Showcase
function SwitchShowcase({ darkMode }: ShowcaseProps) {
  const [switch1, setSwitch1] = useState(false)
  const [switch2, setSwitch2] = useState(true)
  const [switches, setSwitches] = useState({
    notifications: true,
    marketing: false,
    analytics: true
  })

  return (
    <div className="space-y-6">
      <div>
        <h3 className={cn(
          "text-sm font-semibold mb-3",
          darkMode ? "text-gray-700 dark:text-gray-300" : "text-gray-700"
        )}>
          Switches
        </h3>
        <div className="space-y-6">
          {/* Basic Switches */}
          <div className="space-y-3">
            <div className="flex items-center justify-between">
              <Label
                htmlFor="switch1"
                className={cn(
                  "cursor-pointer",
                  darkMode ? "text-gray-700 dark:text-gray-300" : "text-gray-700"
                )}
              >
                Off Switch
              </Label>
              <Switch
                id="switch1"
                checked={switch1}
                onCheckedChange={setSwitch1}
                className={cn(
                  darkMode
                    ? "data-[state=checked]:bg-purple-600"
                    : "data-[state=checked]:bg-purple-500"
                )}
              />
            </div>

            <div className="flex items-center justify-between">
              <Label
                htmlFor="switch2"
                className={cn(
                  "cursor-pointer",
                  darkMode ? "text-gray-700 dark:text-gray-300" : "text-gray-700"
                )}
              >
                On Switch
              </Label>
              <Switch
                id="switch2"
                checked={switch2}
                onCheckedChange={setSwitch2}
                className={cn(
                  darkMode
                    ? "data-[state=checked]:bg-purple-600"
                    : "data-[state=checked]:bg-purple-500"
                )}
              />
            </div>

            <div className="flex items-center justify-between opacity-50">
              <Label htmlFor="switch3" className={cn(darkMode ? "text-gray-700 dark:text-gray-300" : "text-gray-700")}>
                Disabled
              </Label>
              <Switch id="switch3" disabled />
            </div>
          </div>

          {/* Settings Group */}
          <div className={cn(
            "p-4 rounded-lg border",
            darkMode ? "bg-gray-800/50 border-gray-200 dark:border-gray-700" : "bg-white border-gray-200"
          )}>
            <h4 className={cn(
              "text-sm font-medium mb-4",
              darkMode ? "text-white" : "text-gray-900"
            )}>
              Notification Settings
            </h4>
            <div className="space-y-4">
              <div className="flex items-center justify-between">
                <div>
                  <Label
                    htmlFor="notif"
                    className={cn(
                      "cursor-pointer font-medium",
                      darkMode ? "text-gray-700 dark:text-gray-300" : "text-gray-700"
                    )}
                  >
                    Push Notifications
                  </Label>
                  <p className={cn(
                    "text-xs",
                    darkMode ? "text-gray-600 dark:text-gray-400" : "text-gray-500"
                  )}>
                    Receive notifications on your device
                  </p>
                </div>
                <Switch
                  id="notif"
                  checked={switches.notifications}
                  onCheckedChange={(checked) => setSwitches({
                    ...switches,
                    notifications: checked
                  })}
                  className={cn(
                    darkMode
                      ? "data-[state=checked]:bg-purple-600"
                      : "data-[state=checked]:bg-purple-500"
                  )}
                />
              </div>

              <div className="flex items-center justify-between">
                <div>
                  <Label
                    htmlFor="marketing"
                    className={cn(
                      "cursor-pointer font-medium",
                      darkMode ? "text-gray-700 dark:text-gray-300" : "text-gray-700"
                    )}
                  >
                    Marketing Emails
                  </Label>
                  <p className={cn(
                    "text-xs",
                    darkMode ? "text-gray-600 dark:text-gray-400" : "text-gray-500"
                  )}>
                    Receive promotional content
                  </p>
                </div>
                <Switch
                  id="marketing"
                  checked={switches.marketing}
                  onCheckedChange={(checked) => setSwitches({
                    ...switches,
                    marketing: checked
                  })}
                  className={cn(
                    darkMode
                      ? "data-[state=checked]:bg-purple-600"
                      : "data-[state=checked]:bg-purple-500"
                  )}
                />
              </div>

              <div className="flex items-center justify-between">
                <div>
                  <Label
                    htmlFor="analytics"
                    className={cn(
                      "cursor-pointer font-medium",
                      darkMode ? "text-gray-700 dark:text-gray-300" : "text-gray-700"
                    )}
                  >
                    Analytics
                  </Label>
                  <p className={cn(
                    "text-xs",
                    darkMode ? "text-gray-600 dark:text-gray-400" : "text-gray-500"
                  )}>
                    Help us improve with usage data
                  </p>
                </div>
                <Switch
                  id="analytics"
                  checked={switches.analytics}
                  onCheckedChange={(checked) => setSwitches({
                    ...switches,
                    analytics: checked
                  })}
                  className={cn(
                    darkMode
                      ? "data-[state=checked]:bg-purple-600"
                      : "data-[state=checked]:bg-purple-500"
                  )}
                />
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}
