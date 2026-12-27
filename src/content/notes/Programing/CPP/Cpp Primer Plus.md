
[Bjarne Stroustrup](https://www.stroustrup.com/)

#### 指针

##### 4.7.4 使用 new 来分配内存

下面是两种指针创建方式

```c++
//
int *pn = new int;
int higgens;
int *pt = &higgens;
```

>在这两种情况（pn 和 pt）下，都是将一个 int 变量的地址赋给了指针。在第二种情况下，可以通过名称 higgens 来访问该 int，在第一种情况下，则只能通过该指针进行访问。这引出了一个问题：pn 指向的内存没有名称，如何称呼它呢？我们说 pn 指向一个数据对象，这里的“对象”不是“面向对象编程”中的对象，而是一样“东西”。术语“数据对象”比“变量”更通用，它指的是为数据项分配的内存块。因此，变量也是数据对象，但 pn 指向的内存不是变量。乍一看，处理数据对象的指针方法可能不太好用，但它使程序在管理内存方面有更大的控制权。

>对于指针，需要指出的另一点是，new 分配的内存块通常与常规变量声明分配的内存块不同变量 nights 和 pd 的值都存储在被称为栈（stack）的内存区域中，而 new 从被称为堆（heap）或自由存储区（free store）的内存区域分配内存。

![](assets/Cpp%20Primer%20Plus/file-20261104173028648.png)


![](assets/Cpp%20Primer%20Plus/file-20261104173507752.png)

#### 函数

##### 函数指针

若一个函数原型为，`double pam(int);`，对于这个函数的正确指针定义即为使用(* 变量名)替换函数名即可`double (*pf)(int);`

![](assets/Cpp%20Primer%20Plus/file-20261104182156602.png)



##### 返回引用

和传递参数一样，函数的返回值一般也是一个右值，临时值，我们可以通过添加`&`，表示返回引用，即可当作左值，该函数返回值又称为被引用的对象的别名，当然需要注意的是函数内变量的作用域，否则会出现指针悬空的现象。

特殊的是，在此情况下如下可能略显不符合常理的代码块是合法的
```c++
//赋值表达式中，左边的子表达式必须标识一个可修改的内存块，
//函数返回值指向dup的引用，正好满足这一点
accumulate(dup, five) = four;

//accumulate大致定义功能如下
free_throws & accumulate(free_throws & target, const free_throws & source);

//若只希望能够通过函数修改，而不是赋值语句对该左值进行修改，则可以加上const
```


##### 对象、继承和引用

继承其中一个特征是，基类的引用可以指向派生类对象，无需进行强制转换，因此可以定义一个接收基类引用作为参数的函数，而在实际调用时传入派生类对象


##### 函数重载

函数重载的关键在于参数列表，也称作函数特征标(function signature)。对于同名函数，允许包含不同的参数类型和数目，其中需要注意类型引用与类型本身视为同一特征标，而有无const则视为不同。变量名与顺序则是无关紧要的。

```c++
void dribble(char * bits);
void dribble(const char * cbits);
void dabble(char * bits);
void drivel(const char * bits);
```

由于类型引用与类型本身不做区分，而引用参数区分左右值引用，再加上const，变化可以非常复杂，因此还存在以下重载引用参数使用情况，尤其常见于类设计与STL中。

```c++
void sink(double & r1);       // matches modifiable lvalue
void sank(const double & r2); // matches modifiable or const lvalue, rvalue
void sunk(double && r3);      // mathces rvalue
//本质上rvalue是一个临时值，因此可以理解为不可变

void staff(double & rs);        // matches modifiable lvalue
void staff(const double & rcs); // matches rvalue, const lvalue
void stove(double & r1);        // matches modifiable lvalue
void stove(const double & r2);  // matches const lvalue
void stove(double && r3);       // matches rvalue

//函数将根据左值、const还是右值进行最佳匹配
double x = 55.5;
const double y = 32.0;
stove(x);              // calls stove(double &)
stove(y);              // calls stove(const double &)
stove(x+y);            // calls stove(double &&)
//如果没有定义函数 stove(double &&)，stove(x+y)将调用函数 stove(const double &)。
``` 


> [!NOTE] 名称修饰
> C++如何跟踪每一个重载函数呢？它给这些函数指定了秘密身份。使用 C++开发工具中的编辑器编写和编译程序时，C++编译器将执行一些神奇的操作—名称修饰（name decoration）或名称矫正（name mangling），它根据函数原型中指定的形参类型对每个函数名进行加密。请看下述未经修饰的函数原型：
> 	`long MyFunctionFoo(int, float);`
> 这种格式对于人类来说很适合；我们知道函数接受两个参数（一个为 int 类型，另一个为 float 类型），并返回一个 long 值。而编译器将名称转换为不太好看的内部表示，来描述该接口，如下所示：
> 	`?MyFunctionFoo@@YAXH`
> 对原始名称进行的表面看来无意义的修饰（或矫正，因人而异）将对参数数目和类型进行编码。添加的一组符号随函数特征标而异，而修饰时使用的约定随编译器而异。


##### 显示具体化

- 第三代具体化(ISO/ANSI C++标准)如下
	- 对于给定的函数名，可以有非模板函数、模板函数以及显式具体化模板函数及各自的重载版本
	- 显示具体化的原型和定义以`template<>`开头，并通过名称来指出类型
	- 具体化优先于常规模板，非模板优先于具体化和常规模板

除了具体化，还有一个涉及的词是实例化，对于模板函数在编译过程由编译器补充的函数的具体定义，就称作该函数的一个隐式实例化。为此也可以在程序中手动显示实例化，也就是要求编译器主动生成函数的某一具体定义。格式上比起具体化少一个`<>`，如：`template void Swap<int>(int, int); // explicit instantiation`

而具体化则表示不使用编译器生成的具体版本，而是由程序员自行定义，因此优先级要高于常规模板。


##### 编译器如何选择具体使用的函数版本

对于一系列符合要求的候选函数列表，在选择最佳可行函数时，按序遵循如下原则
- 完全匹配，此时常规函数优先于模板
- 提升转换(自动转换，如char、shorts自动转换为int，float转换为double)
- 标准转换(即强制转换，int转换为char，long转换为double)
- 用户定义的转换

其中对于完全匹配，C++允许如下“无关紧要的转换”，均视为完全匹配
![](assets/Cpp%20Primer%20Plus/file-20261227224401549.png)


#### 内存模型与名称空间

